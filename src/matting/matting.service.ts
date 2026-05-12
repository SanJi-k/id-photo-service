import { Injectable } from '@nestjs/common';
import { copyFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { StorageService } from '../storage/storage.service';

@Injectable()
export class MattingService {
  constructor(private readonly storageService: StorageService) {}

  // 第一版抠图占位：保持输入输出接口稳定，后续可替换成第三方 API 或本地模型。
  async removeBackground(originalPath: string): Promise<string> {
    const outputFileName = this.storageService.createFileName(basename(originalPath));
    const mattedPath = this.storageService.buildPath('matted', outputFileName);
    await copyFile(originalPath, mattedPath);
    return mattedPath;
  }
}
