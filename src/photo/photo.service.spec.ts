import { Test } from '@nestjs/testing';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { MattingService } from '../matting/matting.service';
import { StorageService } from '../storage/storage.service';
import { PhotoService } from './photo.service';

describe('PhotoService', () => {
  let photoService: PhotoService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [PhotoService, StorageService, MattingService],
    }).compile();

    photoService = moduleRef.get(PhotoService);
    photoService.onModuleInit();
  });

  it('creates an upload task', () => {
    const task = photoService.createTask('uploads/original/test.jpg');

    expect(task.id).toBeDefined();
    expect(task.status).toBe('uploaded');
  });

  it('renders output and preview files', async () => {
    const originalDir = join(process.cwd(), 'uploads', 'original');
    mkdirSync(originalDir, { recursive: true });
    const originalPath = join(originalDir, 'unit-test.jpg');
    const imageBuffer = await sharp({
      create: {
        width: 100,
        height: 100,
        channels: 3,
        background: '#ffffff',
      },
    })
      .jpeg()
      .toBuffer();
    writeFileSync(originalPath, imageBuffer);

    const task = photoService.createTask(originalPath);
    await photoService.matting(task.id);
    const renderedTask = await photoService.render(task.id, {
      backgroundColor: 'blue',
      sizeKey: 'one-inch',
    });

    expect(renderedTask.status).toBe('rendered');
    expect(renderedTask.outputPath && existsSync(renderedTask.outputPath)).toBe(
      true,
    );
    expect(
      renderedTask.previewPath && existsSync(renderedTask.previewPath),
    ).toBe(true);
  });
});
