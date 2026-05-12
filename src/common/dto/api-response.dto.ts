export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

// 统一包装 JSON 接口响应，文件预览和下载接口直接返回文件流。
export function ok<T>(data: T, message = 'success'): ApiResponse<T> {
  return {
    code: 0,
    message,
    data,
  };
}
