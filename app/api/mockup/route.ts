import { NextRequest } from 'next/server';
import sharp from 'sharp';
import path from 'path';
import { MOCKUPS } from '@/lib/presets';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const file = form.get('screenshot') as File | null;
  const mockupId = String(form.get('mockup') || '');
  const format = String(form.get('format') || 'png');

  if (!file) return new Response('Missing screenshot file', { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());

  const meta = MOCKUPS.find(m => m.id === mockupId);
  if (!meta) return new Response('Unknown mockup', { status: 400 });

  // Locate mockup image in /public/mockups
  const imgPath = path.join(process.cwd(), 'public', meta.image.replace(/^\//,''));
  try {
    const base = sharp(imgPath).png();
    const resized = await sharp(buf).resize(meta.screen.width, meta.screen.height, { fit: 'cover' }).toBuffer();

    const comp = await base
      .composite([{ input: resized, left: meta.screen.x, top: meta.screen.y }])
      .toFormat(format as any)
      .toBuffer();

    return new Response(comp, { headers: { 'Content-Type': `image/${format}` } });
  } catch (e:any) {
    return new Response(e?.message || 'Failed to create mockup. Ensure mockup PNGs exist in /public/mockups with transparent screens.', { status: 500 });
  }
}
