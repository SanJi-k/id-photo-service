import { Module } from '@nestjs/common';
import { MattingModule } from '../matting/matting.module';
import { StorageModule } from '../storage/storage.module';
import { PhotoController } from './photo.controller';
import { PhotoService } from './photo.service';

@Module({
  imports: [StorageModule, MattingModule],
  controllers: [PhotoController],
  providers: [PhotoService],
})
export class PhotoModule {}
