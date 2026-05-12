import {
  BackgroundColorKey,
  PhotoSizeKey,
} from '../../common/constants/photo.constants';

export type PhotoTaskStatus = 'uploaded' | 'matted' | 'rendered';

export interface PhotoTask {
  id: string;
  status: PhotoTaskStatus;
  originalPath: string;
  mattedPath?: string;
  outputPath?: string;
  previewPath?: string;
  backgroundColor?: BackgroundColorKey;
  sizeKey?: PhotoSizeKey;
  createdAt: string;
  updatedAt: string;
}
