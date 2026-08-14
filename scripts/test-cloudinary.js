import { uploadImage } from '../src/utils/cloudinary.js';

const onePixelPngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=';
const buffer = Buffer.from(onePixelPngBase64, 'base64');

async function run() {
  try {
    const res = await uploadImage(buffer, 'image/png', 'test_profiles');
    console.log('UPLOAD_SUCCESS_URL=' + (res.secure_url || res.url));
    process.exit(0);
  } catch (err) {
    console.error('UPLOAD_ERROR', err.message || err);
    process.exit(2);
  }
}

run();
