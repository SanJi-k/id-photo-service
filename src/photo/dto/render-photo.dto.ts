import { IsIn } from 'class-validator';
import {
  BACKGROUND_COLORS,
  PHOTO_SIZES,
} from '../../common/constants/photo.constants';
import type {
  BackgroundColorKey,
  PhotoSizeKey,
} from '../../common/constants/photo.constants';

export class RenderPhotoDto {
  @IsIn(Object.keys(BACKGROUND_COLORS), {
    message: 'backgroundColor 仅支持 red、blue、white',
  })
  backgroundColor: BackgroundColorKey;

  @IsIn(Object.keys(PHOTO_SIZES), {
    message: 'sizeKey 仅支持 one-inch、two-inch、exam',
  })
  sizeKey: PhotoSizeKey;
}
