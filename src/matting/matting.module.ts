import { Module } from '@nestjs/common';
import { StorageModule } from '../storage/storage.module';
import { MattingService } from './matting.service';

@Module({
  imports: [StorageModule],
  providers: [MattingService],
  exports: [MattingService],
})
export class MattingModule {}
