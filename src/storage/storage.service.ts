import { Injectable } from '@nestjs/common';
import { existsSync, mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { randomUUID } from 'node:crypto';

export type StorageBucket = 'original' | 'matted' | 'output';

@Injectable()
export class StorageService {
  private readonly uploadRoot = join(process.cwd(), 'uploads');

  // 确保本地存储目录存在，便于首次启动时直接上传文件。
  ensureUploadDirs() {
    for (const bucket of ['original', 'matted', 'output'] satisfies StorageBucket[]) {
      const dir = this.getBucketDir(bucket);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
    }
  }

  getBucketDir(bucket: StorageBucket) {
    return join(this.uploadRoot, bucket);
  }

  // 生成统一文件名，避免用户上传文件名带来的冲突和路径风险。
  createFileName(originalName: string, extension = extname(originalName)) {
    return `${randomUUID()}${extension.toLowerCase() || '.jpg'}`;
  }

  buildPath(bucket: StorageBucket, fileName: string) {
    return join(this.getBucketDir(bucket), fileName);
  }
}
