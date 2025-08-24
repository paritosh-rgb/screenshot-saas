
import { NextRequest } from 'next/server';
import { listFolders, createFolder } from '@/server/db';

export const runtime = 'nodejs';

export async function GET() {
  return Response.json({ folders: listFolders() });
}

export async function POST(req: NextRequest) {
  const data = await req.json().catch(()=>({}));
  const name = String(data?.name || '').trim();
  if (!name) return new Response('Folder name required', { status: 400 });
  const folder = createFolder(name);
  return Response.json(folder);
}
