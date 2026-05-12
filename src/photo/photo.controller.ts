import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { Response } from 'express';
import { randomUUID } from 'node:crypto';
import { ok } from '../common/dto/api-response.dto';
import { ALLOWED_IMAGE_MIME_TYPES } from '../common/constants/photo.constants';
import { RenderPhotoDto } from './dto/render-photo.dto';
import { PhotoService } from './photo.service';

@Controller('photos')
export class PhotoController {
  constructor(private readonly photoService: PhotoService) {}

  // 上传原始照片，文件字段名固定为 file，便于小程序端表单上传。
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          const originalDir = join(process.cwd(), 'uploads', 'original');
          mkdirSync(originalDir, { recursive: true });
          callback(null, originalDir);
        },
        filename: (_req, file, callback) => {
          const extension = extname(file.originalname).toLowerCase() || '.jpg';
          callback(null, `${randomUUID()}${extension}`);
        },
      }),
      fileFilter: (_req, file, callback) => {
        if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype as never)) {
          callback(
            new BadRequestException('仅支持 jpg、jpeg、png、webp 图片'),
            false,
          );
          return;
        }
        callback(null, true);
      },
      limits: {
        fileSize: 10 * 1024 * 1024,
      },
    }),
  )
  upload(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('请上传照片文件');
    }

    const task = this.photoService.createTask(file.path);
    return ok({
      photoId: task.id,
      status: task.status,
    });
  }

  // 执行抠图占位流程，后续真实抠图接入时保持接口不变。
  @Post(':id/matting')
  async matting(@Param('id') id: string) {
    const task = await this.photoService.matting(id);
    return ok({
      photoId: task.id,
      status: task.status,
    });
  }

  // 根据用户选择的背景色和尺寸生成预览图与高清成品图。
  @Post(':id/render')
  async render(@Param('id') id: string, @Body() dto: RenderPhotoDto) {
    const task = await this.photoService.render(id, dto);
    return ok({
      photoId: task.id,
      status: task.status,
      backgroundColor: task.backgroundColor,
      sizeKey: task.sizeKey,
      previewUrl: `/photos/${task.id}/preview`,
      downloadUrl: `/photos/${task.id}/download`,
    });
  }

  // 返回预览图，前端可直接放入 image 组件展示。
  @Get(':id/preview')
  preview(@Param('id') id: string, @Res() res: Response) {
    const filePath = this.photoService.getPreviewPath(id);
    return res.sendFile(filePath);
  }

  // 下载高清无水印成品图。
  @Get(':id/download')
  download(@Param('id') id: string, @Res() res: Response) {
    const filePath = this.photoService.getDownloadPath(id);
    return res.download(filePath, `id-photo-${id}.jpg`);
  }
}
