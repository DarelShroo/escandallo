const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const inputPath = path.join(__dirname, '../../../frontend/assets/header/image/logo.png');
const outputPath = path.join(__dirname, '../../../frontend/assets/header/image/logo.webp');

if (fs.existsSync(inputPath)) {
    sharp(inputPath)
        .webp({ quality: 80, effort: 6 })
        .toFile(outputPath)
        .then(info => console.log('Logo converted to WebP:', info))
        .catch(err => console.error('Error converting logo:', err));
} else {
    console.error('Logo source not found:', inputPath);
}
