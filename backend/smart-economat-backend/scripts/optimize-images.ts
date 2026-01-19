import * as fs from 'fs';
import * as path from 'path';
// @ts-ignore
const sharp = require('sharp');

const optimizeImage = async (filePath: string) => {
  try {
    const ext = path.extname(filePath).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
      return;
    }

    console.log(`Optimizing: ${filePath}`);
    const tempPath = filePath + '.tmp';
    const image = sharp(filePath);
    
    let transformer = image.resize({
      width: 1024,
      height: 1024,
      fit: 'inside',
      withoutEnlargement: true,
    });

    if (ext === '.png') {
      transformer = transformer.png({ quality: 80, compressionLevel: 8 });
    } else if (ext === '.webp') {
      transformer = transformer.webp({ quality: 80 });
    } else {
      transformer = transformer.jpeg({ quality: 80, mozjpeg: true });
    }

    await transformer.toFile(tempPath);
    fs.unlinkSync(filePath);
    fs.renameSync(tempPath, filePath);
    console.log(`Done: ${filePath}`);
  } catch (error) {
    console.error(`Failed: ${filePath}`, error);
  }
};

const processed = new Set<string>();

const walk = async (dir: string) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      await walk(filePath);
    } else {
      if (!processed.has(filePath)) {
          await optimizeImage(filePath);
          processed.add(filePath);
      }
    }
  }
};

const uploadsDir = path.join(__dirname, '../uploads');
if (fs.existsSync(uploadsDir)) {
    console.log(`Starting optimization in ${uploadsDir}`);
    walk(uploadsDir).then(() => console.log('All done.'));
} else {
    console.log(`Uploads dir not found: ${uploadsDir}`);
}
