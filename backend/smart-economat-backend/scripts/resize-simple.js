const sharp = require('sharp');
const fs = require('fs');

async function resize() {
    try {
        await sharp('/app/logo_original.png')
            .resize(182, 64, { fit: 'inside' })
            .toFile('/app/logo_resized.png');
        console.log('Success');
    } catch (e) {
        console.error(e);
    }
}
resize();
