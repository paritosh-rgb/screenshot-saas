
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

type Folder = {
  id: string;
  name: string;
  createdAt: string;
};

type Item = {
  id: string;
  url: string;
  width: number;
  height: number;
  format: string;
  scale: number;
  fullPage: boolean;
  createdAt: string;
  folderId: string | null;
  tags: string[];
  fileName: string; // relative under /public/storage
};

type DB = { folders: Folder[]; items: Item[] };

function readDB(): DB {
  if (!fs.existsSync(DB_PATH)) {
    return { folders: [], items: [] };
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  try {
    return JSON.parse(raw);
  } catch {
    return { folders: [], items: [] };
  }
}

function writeDB(db: DB) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

export function listFolders(): Folder[] {
  return readDB().folders;
}

export function createFolder(name: string): Folder {
  const db = readDB();
  const folder: Folder = { id: crypto.randomUUID(), name, createdAt: new Date().toISOString() };
  db.folders.push(folder);
  writeDB(db);
  return folder;
}

export function listItems(opts?: { folderId?: string | null; tag?: string | null }): Item[] {
  const db = readDB();
  let items = db.items;
  if (opts?.folderId !== undefined) {
    items = items.filter(i => (opts.folderId === null ? i.folderId === null : i.folderId === opts.folderId));
  }
  if (opts?.tag) {
    items = items.filter(i => i.tags.includes(opts.tag as string));
  }
  return items.sort((a,b)=> new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());
}

export function addItem(item: Omit<Item,'id'|'createdAt'>): Item {
  const db = readDB();
  const newItem: Item = { ...item, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  db.items.push(newItem);
  writeDB(db);
  return newItem;
}

export function deleteItem(id: string): boolean {
  const db = readDB();
  const idx = db.items.findIndex(i => i.id === id);
  if (idx === -1) return false;
  const [removed] = db.items.splice(idx, 1);
  writeDB(db);
  return true;
}

export function updateItemTags(id: string, tags: string[]): Item | null {
  const db = readDB();
  const it = db.items.find(i => i.id === id);
  if (!it) return null;
  it.tags = Array.from(new Set(tags.map(t => t.trim()).filter(Boolean)));
  writeDB(db);
  return it;
}

export type { Folder, Item };


export function updateItemFolder(id: string, folderId: string | null) {
  const db = readDB();
  const it = db.items.find(i => i.id === id);
  if (!it) return null;
  it.folderId = folderId;
  writeDB(db);
  return it;
}
