
import { NextRequest } from 'next/server';
import path from 'path';
import fs from 'fs';
import { deleteItem, updateItemTags, updateItemFolder, listItems } from '@/server/db';

export const runtime = 'nodejs';

export async function DELETE(_: NextRequest, { params }: { params: { id: string }}) {
  const id = params.id;
  // Also delete file if present
  const items = listItems();
  const it = items.find(i => i.id === id);
  if (it) {
    const fileAbs = path.join(process.cwd(), 'public', it.fileName);
    if (fs.existsSync(fileAbs)) fs.unlinkSync(fileAbs);
  }
  const ok = deleteItem(id);
  if (!ok) return new Response('Not found', { status: 404 });
  return new Response(null, { status: 204 });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string }}) {
  const id = params.id;
  const data = await req.json().catch(()=>({}));
  if (!data || !Array.isArray(data.tags)) return new Response('tags array required', { status: 400 });
  const updated = updateItemTags(id, data.tags);
  if (!updated) return new Response('Not found', { status: 404 });
  return Response.json(updated);
}
