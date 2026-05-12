import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { existsSync } from 'node:fs';
import { basename } from 'node:path';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import {
  BACKGROUND_COLORS,
  PHOTO_SIZES,
} from '../common/constants/photo.constants';
import { MattingService } from '../matting/matting.service';
import { StorageService } from '../storage/storage.service';
import { RenderPhotoDto } from './dto/render-photo.dto';
import { PhotoTask } from './interfaces/photo-task.interface';

@Injectable()
export class PhotoService implements OnModuleInit {
  private readonly tasks = new Map<string, PhotoTask>();

  constructor(
    private readonly storageService: StorageService,
    private readonly mattingService: MattingService,
  ) {}

  // 服务启动时创建本地存储目录，保证首次请求也能正常保存文件。
  onModuleInit() {
    this.storageService.ensureUploadDirs();
  }

  // 记录上传任务。第一版使用内存任务表，后续可替换为数据库。
  createTask(originalPath: string): PhotoTask {
    const now = new Date().toISOString();
    const task: PhotoTask = {
      id: randomUUID(),
      status: 'uploaded',
      originalPath,
      createdAt: now,
      updatedAt: now,
    };

    this.tasks.set(task.id, task);
    return task;
  }

  // 调用抠图适配器生成中间图，并更新任务状态。
  async matting(id: string): Promise<PhotoTask> {
    const task = this.getTask(id);
    if (!existsSync(task.originalPath)) {
      throw new NotFoundException('原始照片文件不存在');
    }

    const mattedPath = await this.mattingService.removeBackground(
      task.originalPath,
    );
    task.mattedPath = mattedPath;
    task.status = 'matted';
    task.updatedAt = new Date().toISOString();
    return task;
  }

  // 合成背景并裁剪到目标尺寸，同时生成预览图和高清下载图。
  async render(id: string, dto: RenderPhotoDto): Promise<PhotoTask> {
    const task = this.getTask(id);
    const sourcePath = task.mattedPath ?? task.originalPath;
    if (!existsSync(sourcePath)) {
      throw new NotFoundException('待处理照片文件不存在');
    }

    const size = PHOTO_SIZES[dto.sizeKey];
    const background = BACKGROUND_COLORS[dto.backgroundColor];
    const outputFileName = `${basename(sourcePath, undefined)}-${dto.backgroundColor}-${dto.sizeKey}.jpg`;
    const outputPath = this.storageService.buildPath('output', outputFileName);
    const previewPath = this.storageService.buildPath(
      'output',
      `preview-${outputFileName}`,
    );

    await sharp({
      create: {
        width: size.width,
        height: size.height,
        channels: 3,
        background,
      },
    })
      .composite([
        {
          input: await sharp(sourcePath)
            .resize(size.width, size.height, { fit: 'cover' })
            .toBuffer(),
        },
      ])
      .jpeg({ quality: 95 })
      .toFile(outputPath);

    await sharp(outputPath)
      .resize(Math.round(size.width * 0.6), Math.round(size.height * 0.6))
      .jpeg({ quality: 85 })
      .toFile(previewPath);

    task.outputPath = outputPath;
    task.previewPath = previewPath;
    task.backgroundColor = dto.backgroundColor;
    task.sizeKey = dto.sizeKey;
    task.status = 'rendered';
    task.updatedAt = new Date().toISOString();
    return task;
  }

  // 获取预览图路径，未生成时给出明确错误。
  getPreviewPath(id: string): string {
    const task = this.getTask(id);
    if (!task.previewPath || !existsSync(task.previewPath)) {
      throw new BadRequestException('请先生成预览图');
    }
    return task.previewPath;
  }

  // 获取下载图路径，未生成时给出明确错误。
  getDownloadPath(id: string): string {
    const task = this.getTask(id);
    if (!task.outputPath || !existsSync(task.outputPath)) {
      throw new BadRequestException('请先生成成品图');
    }
    return task.outputPath;
  }

  private getTask(id: string): PhotoTask {
    const task = this.tasks.get(id);
    if (!task) {
      throw new NotFoundException('照片任务不存在');
    }
    return task;
  }
}
