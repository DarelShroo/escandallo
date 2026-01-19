const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const inputPath = '/frontend/assets/header/image/logo.png';
const tempPath = '/frontend/assets/header/image/logo_opt.png';

async function resize() {
    try {
        console.log('Resizing logo...');
        await sharp(inputPath)
            .resize(182, 64, { fit: 'inside' }) // 2x for retina (91x32 display)
            .toFile(tempPath);
        
        fs.unlinkSync(inputPath);
        fs.renameSync(tempPath, inputPath);
        console.log('Logo resized successfully.');
    } catch (error) {
        console.error('Error resizing logo:', error);
    }
}

resize();
