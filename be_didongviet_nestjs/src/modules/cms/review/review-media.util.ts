import { BadRequestException, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import type { MediaService } from '../../../common/utils/media.service';

export function cleanupReviewUploadedFiles(files?: {
  reviewImages?: Express.Multer.File[];
  reviewVideo?: Express.Multer.File[];
}): void {
  const all = [...(files?.reviewImages ?? []), ...(files?.reviewVideo ?? [])];
  for (const file of all) {
    if (file.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch {
        // Bỏ qua lỗi xóa file tạm
      }
    }
  }
}

export async function processReviewImages(
  mediaService: MediaService,
  logger: Logger,
  uploadedFiles?: Express.Multer.File[],
  bodyImages?: string[],
): Promise<string[]> {
  if (!uploadedFiles || uploadedFiles.length === 0) {
    return bodyImages ?? [];
  }
  if (uploadedFiles.length > 6) {
    cleanupReviewUploadedFiles({ reviewImages: uploadedFiles });
    throw new BadRequestException('Tối đa 6 ảnh cho mỗi đánh giá');
  }

  return Promise.all(
    uploadedFiles.map(async (file) => {
      await mediaService.ensureValidMedia(file.path, ['image']);
      const ext = path.extname(file.originalname).toLowerCase();
      const outputFilename = ext ? file.filename.replace(ext, '.jpg') : `${file.filename}.jpg`;
      const outputPath = path.join(path.dirname(file.path), outputFilename);
      try {
        await mediaService.compressImage(file.path, outputPath, {
          maxWidth: 1080,
          maxSizeMB: 2,
        });
        if (file.path !== outputPath && fs.existsSync(file.path)) {
          await fs.promises.unlink(file.path);
        }
        return `/uploads/reviews/${outputFilename}`;
      } catch (err) {
        if (fs.existsSync(file.path)) {
          await fs.promises.unlink(file.path).catch(() => undefined);
        }
        logger.warn(`Nén ảnh review thất bại: ${String(err)}`);
        throw new BadRequestException('Không thể xử lý tệp ảnh tải lên');
      }
    }),
  );
}

export async function processReviewVideo(
  mediaService: MediaService,
  logger: Logger,
  videoFile?: Express.Multer.File,
): Promise<string | null> {
  if (!videoFile) {
    return null;
  }

  await mediaService.ensureValidMedia(videoFile.path, ['video']);
  const ext = path.extname(videoFile.originalname).toLowerCase();
  const outputFilename = ext
    ? videoFile.filename.replace(ext, '.mp4')
    : `${videoFile.filename}.mp4`;
  const outputPath = path.join(path.dirname(videoFile.path), outputFilename);

  try {
    await mediaService.compressVideo(videoFile.path, outputPath);
    if (videoFile.path !== outputPath && fs.existsSync(videoFile.path)) {
      await fs.promises.unlink(videoFile.path);
    }
    return `/uploads/reviews/${outputFilename}`;
  } catch (err) {
    if (fs.existsSync(videoFile.path)) {
      await fs.promises.unlink(videoFile.path).catch(() => undefined);
    }
    logger.warn(`Nén video review thất bại: ${String(err)}`);
    throw new BadRequestException('Không thể xử lý tệp video tải lên');
  }
}
