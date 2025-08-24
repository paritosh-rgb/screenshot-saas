
import { NextRequest } from 'next/server';
import path from 'path';
import fs from 'fs';
import { listItems, addItem } from '@/server/db';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const folderId = searchParams.get('folderId');
  const tag = searchParams.get('tag');
  const items = listItems({ folderId: folderId === 'null' ? null : folderId || undefined, tag });
  return Response.json({ items });
}

export async function POST(req: NextRequest) {
  // Accept multipart: screenshot file + metadata, save file under public/storage
  const form = await req.formData();
  const file = form.get('file') as File | null;
  if (!file) return new Response('file required', { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());

  const url = String(form.get('url') || '');
  const width = Number(form.get('width') || 0);
  const height = Number(form.get('height') || 0);
  const format = String(form.get('format') || 'png');
  const scale = Number(form.get('scale') || 1);
  const fullPage = String(form.get('fullPage') || 'false') === 'true';
  const folderId = form.get('folderId') ? String(form.get('folderId')) : null;
  const tagsCsv = String(form.get('tags') || '').trim();
  const tags = tagsCsv ? tagsCsv.split(',').map(s=>s.trim()).filter(Boolean) : [];

  const ext = format === 'pdf' ? 'pdf' : (format === 'jpeg' ? 'jpg' : format);
  const id = crypto.randomUUID();
  const fileName = `storage/${id}.${ext}`;
  const abs = path.join(process.cwd(), 'public', 'storage');
  fs.mkdirSync(abs, { recursive: true });
  fs.writeFileSync(path.join(process.cwd(), 'public', fileName), buf);

  const saved = addItem({
    url, width, height, format, scale, fullPage,
    folderId, tags, fileName
  });

  return Response.json(saved);
}
