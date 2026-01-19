const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const uploadsDir = path.join(__dirname, '../uploads/productos');

if (!fs.existsSync(uploadsDir)) {
    console.error('Uploads directory not found:', uploadsDir);
    process.exit(1);
}

fs.readdir(uploadsDir, async (err, files) => {
    if (err) {
        console.error('Error reading directory:', err);
        return;
    }

    const imageFiles = files.filter(file => /\.(jpg|jpeg|png)$/i.test(file));
    console.log(`Found ${imageFiles.length} images to optimize.`);

    for (const file of imageFiles) {
        const inputPath = path.join(uploadsDir, file);
        const fileExt = path.extname(file);
        const fileName = path.basename(file, fileExt);
        const outputPath = path.join(uploadsDir, `${fileName}.webp`);

        // Skip if WebP already exists and is recent (optional, but good for re-runs)
        // For this task, we overwrite/ensure it exists.

        try {
            await sharp(inputPath)
                .resize(150, 150, { // Resize to 150x150 max to cover 40x40 nicely with retina
                    fit: 'inside',
                    withoutEnlargement: true
                }) 
                .webp({ quality: 80, effort: 6 })
                .toFile(outputPath);
            
            console.log(`✅ Optimized: ${file} -> ${fileName}.webp`);
        } catch (error) {
            console.error(`❌ Error processing ${file}:`, error);
        }
    }
    console.log('Optimization complete.');
});
