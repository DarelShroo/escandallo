import { Injectable, Logger } from '@nestjs/common';
// @ts-ignore
const sharp = require('sharp');
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ImageOptimizationService {
  private readonly logger = new Logger(ImageOptimizationService.name);

  async optimizeImage(filePath: string): Promise<void> {
    try {
      const ext = path.extname(filePath).toLowerCase();
      if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
        return;
      }

      const tempPath = filePath + '.tmp';
      const image = sharp(filePath);
      const metadata = await image.metadata();

      // Skip if already optimized/small enough? 
      // For now, always re-process to ensure consistency.

      let transformer = image.resize({
        width: 1024,
        height: 1024,
        fit: 'inside', // Maintain aspect ratio, max dims
        withoutEnlargement: true,
      });

      if (ext === '.png') {
        transformer = transformer.png({ quality: 80, compressionLevel: 8 });
      } else if (ext === '.webp') {
        transformer = transformer.webp({ quality: 80 });
      } else {
        // JPEG/JPG
        transformer = transformer.jpeg({ quality: 80, mozjpeg: true });
      }

      await transformer.toFile(tempPath);

      // Replace original with optimized
      fs.unlinkSync(filePath);
      fs.renameSync(tempPath, filePath);

      this.logger.log(`Optimized image: ${filePath}`);
    } catch (error) {
      this.logger.error(`Failed to optimize image ${filePath}`, error);
      // Don't throw, just log. Original file remains valid (or partially processed? unlinking is last step).
      // If error happens during toFile, original is safe.
    }
  }
}
