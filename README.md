# id-photo-service
This is a backen project.

# id-photo-service

小程序标准证件照生成后端 MVP，支持上传照片、抠图占位处理、选择背景色和尺寸、预览、下载。

## 本地启动

```bash
npm install
npm run start:dev
```

默认端口：`3000`

## API

- `POST /photos/upload`：上传原始照片，表单字段名为 `file`
- `POST /photos/:id/matting`：执行抠图占位处理
- `POST /photos/:id/render`：生成预览和成品，JSON 参数为 `backgroundColor`、`sizeKey`
- `GET /photos/:id/preview`：查看预览图
- `GET /photos/:id/download`：下载高清无水印成品图

## 可选参数

背景色：`red`、`blue`、`white`

尺寸：`one-inch`、`two-inch`、`exam`
