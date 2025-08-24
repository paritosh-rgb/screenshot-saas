import sharp from 'sharp';
export async function toWebP(input: Buffer) {
  return await sharp(input).webp({ quality: 95 }).toBuffer();
}
