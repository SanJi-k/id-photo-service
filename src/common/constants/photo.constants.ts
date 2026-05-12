export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const BACKGROUND_COLORS = {
  red: '#D0021B',
  blue: '#1E73E8',
  white: '#FFFFFF',
} as const;

export type BackgroundColorKey = keyof typeof BACKGROUND_COLORS;

export const PHOTO_SIZES = {
  'one-inch': {
    label: '1寸',
    width: 295,
    height: 413,
  },
  'two-inch': {
    label: '2寸',
    width: 413,
    height: 579,
  },
  exam: {
    label: '考试证件照',
    width: 480,
    height: 640,
  },
} as const;

export type PhotoSizeKey = keyof typeof PHOTO_SIZES;
