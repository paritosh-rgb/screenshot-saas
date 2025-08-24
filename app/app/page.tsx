'use client';

import { useEffect, useMemo, useState } from 'react';

// Format date/time in Asia/Kolkata (IST)
const formatIST = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(iso));

import Loader from '@/components/Loader';
import { SIZE_PRESETS, FORMAT_OPTIONS, MOCKUPS } from '@/lib/presets';

type Folder = { id: string; name: string; createdAt: string };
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
  fileName: string;
};

export default function AppPage() {
  // Controls
  const [url, setUrl] = useState('https://example.com');
  const [width, setWidth] = useState(1920);
  const [height, setHeight] = useState(1080);
  const [format, setFormat] = useState('png');
  const [scale, setScale] = useState(1);
  const [fullPage, setFullPage] = useState(false);
  const [mockup, setMockup] = useState('iphone16');
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [mockupUrl, setMockupUrl] = useState<string | null>(null);
  const [useAuthCookies, setUseAuthCookies] = useState(false);
  const [cookieHeader, setCookieHeader] = useState('');

  // Folders/Tags/History
  const [folders, setFolders] = useState<Folder[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<'all' | 'none' | string>('all');
  const [newFolderName, setNewFolderName] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [filterTag, setFilterTag] = useState('');
  const [items, setItems] = useState<Item[]>([]);

  const filteredItems = useMemo(() => {
    return items
      .filter(i =>
        selectedFolder === 'all'
          ? true
          : selectedFolder === 'none'
          ? i.folderId === null
          : i.folderId === selectedFolder
      )
      .filter(i => (filterTag ? i.tags.includes(filterTag) : true));
  }, [items, selectedFolder, filterTag]);

  const refreshFolders = async () => {
    const res = await fetch('/api/folders');
    const data = await res.json();
    setFolders(data.folders || []);
  };

  const refreshItems = async () => {
    const params = new URLSearchParams();
    if (selectedFolder === 'none') params.set('folderId', 'null');
    else if (selectedFolder !== 'all') params.set('folderId', String(selectedFolder));
    if (filterTag) params.set('tag', filterTag);
    const res = await fetch('/api/history?' + params.toString());
    const data = await res.json();
    setItems(data.items || []);
  };

  useEffect(() => {
    refreshFolders();
  }, []);
  useEffect(() => {
    refreshItems();
  }, [selectedFolder, filterTag]);

  const takeScreenshot = async () => {
    setLoading(true);
    setImageUrl(null);
    setMockupUrl(null);
    try {
      const res = await fetch(
        `${useAuthCookies ? '/api/screenshot-auth' : '/api/screenshot'}?` +
          new URLSearchParams({
            url,
            width: String(width),
            height: String(height),
            format,
            scale: String(scale),
            fullPage: String(fullPage),
            ...(useAuthCookies && cookieHeader ? { cookieHeader } : {}),
          })
      );
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      setImageUrl(objectUrl);

      // Save to history
      const body = new FormData();
      body.append('file', blob, `screenshot.${format === 'pdf' ? 'pdf' : format}`);
      body.append('url', url);
      body.append('width', String(width));
      body.append('height', String(height));
      body.append('format', format);
      body.append('scale', String(scale));
      body.append('fullPage', String(fullPage));
      if (selectedFolder === 'none') {
        // store as unfiled (folderId null)
      } else if (selectedFolder !== 'all') {
        body.append('folderId', String(selectedFolder));
      }
      body.append('tags', tagsInput);
      await fetch('/api/history', { method: 'POST', body });

      await refreshItems();
    } catch (e: any) {
      alert(e.message || 'Failed to capture screenshot.');
    } finally {
      setLoading(false);
    }
  };

  const buildMockup = async () => {
    if (!imageUrl) return;
    setLoading(true);
    setMockupUrl(null);
    try {
      const imgBlob = await fetch(imageUrl).then(r => r.blob());
      const body = new FormData();
      body.append('mockup', mockup);
      body.append('format', 'png');
      body.append('screenshot', imgBlob, 'screenshot.png');
      const res = await fetch('/api/mockup', { method: 'POST', body });
      if (!res.ok) throw new Error(await res.text());
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      setMockupUrl(objectUrl);
    } catch (e: any) {
      alert(e.message || 'Failed to build mockup.');
    } finally {
      setLoading(false);
    }
  };

  const createFolder = async () => {
    const name = newFolderName.trim();
    if (!name) return;
    const res = await fetch('/api/folders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (!res.ok) {
      alert(await res.text());
      return;
    }
    setNewFolderName('');
    await refreshFolders();
  };

  const removeItem = async (id: string) => {
    if (!confirm('Delete this screenshot?')) return;
    const res = await fetch('/api/history/' + id, { method: 'DELETE' });
    if (res.ok) await refreshItems();
  };

  const updateTags = async (id: string, tags: string[]) => {
    const res = await fetch('/api/history/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tags }),
    });
    if (res.ok) await refreshItems();
  };

  const moveItem = async (id: string) => {
    const names = ['Unfiled', ...folders.map(f => f.name)];
    const choice = prompt('Move to folder (type exact name):\n' + names.join('\n'));
    if (choice === null) return;
    let folderId: string | null = null;
    if (choice !== 'Unfiled') {
      const target = folders.find(f => f.name === choice);
      if (!target) {
        alert('Folder not found');
        return;
      }
      folderId = target.id;
    }
    const res = await fetch('/api/history/' + id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folderId }),
    });
    if (res.ok) await refreshItems();
  };

  // ---------- RENDER ----------
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold mb-6">Screenshot Studio</h1>

      {/* Responsive grid: sidebar • controls • previews */}
      <div className="grid gap-6 xl:grid-cols-[260px_460px_1fr] lg:grid-cols-1">
        {/* Sidebar */}
        <aside className="space-y-5">
          <div className="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-3">
            <div className="text-sm uppercase tracking-wider text-white/60">Folders</div>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setSelectedFolder('all')}
                className={`text-left px-3 py-2 rounded-lg border ${
                  selectedFolder === 'all' ? 'border-[var(--brand)]' : 'border-[var(--card-border)]'
                } hover:bg-white/5`}
              >
                All
              </button>
              <button
                onClick={() => setSelectedFolder('none')}
                className={`text-left px-3 py-2 rounded-lg border ${
                  selectedFolder === 'none' ? 'border-[var(--brand)]' : 'border-[var(--card-border)]'
                } hover:bg-white/5`}
              >
                Unfiled
              </button>
              {folders.map(f => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFolder(f.id)}
                  className={`text-left px-3 py-2 rounded-lg border ${
                    selectedFolder === f.id ? 'border-[var(--brand)]' : 'border-[var(--card-border)]'
                  } hover:bg-white/5`}
                >
                  {f.name}
                </button>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--card-border)]">
              <div className="text-xs text-white/60 mb-1">New folder</div>
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <input
                  value={newFolderName}
                  onChange={e => setNewFolderName(e.target.value)}
                  placeholder="Folder name"
                  className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none"
                />
                <button
                  onClick={createFolder}
                  className="px-3 py-2 rounded-lg border border-[var(--card-border)] hover:bg-white/10 text-sm whitespace-nowrap"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-3">
            <div className="text-sm uppercase tracking-wider text-white/60">Filter by tag</div>
            <input
              value={filterTag}
              onChange={e => setFilterTag(e.target.value)}
              placeholder="e.g. hero, blog"
              className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none"
            />
          </div>
          <div className="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm uppercase tracking-wider text-white/60">Cookie (optional)</div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={useAuthCookies}
                  onChange={(e) => setUseAuthCookies(e.target.checked)}
                />
                Use cookie for login pages
              </label>
            </div>
            <textarea
              value={cookieHeader}
              onChange={(e) => setCookieHeader(e.target.value)}
              placeholder="Paste raw Cookie header, e.g. SESSIONID=abc123; other=value"
              className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none min-h-[92px] disabled:opacity-50"
              disabled={!useAuthCookies}
            />
            <p className="text-xs text-white/50 leading-relaxed">
              When enabled, screenshots are taken using <code className="px-1 py-0.5 rounded bg-black/30 border border-[var(--card-border)]">/api/screenshot-auth</code>
              and the cookie is sent on the initial request. Leave it off for public pages.
            </p>
          </div>

        </aside>

        {/* Controls column */}
        <section className="space-y-5">
          <div className="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-4 w-full">
            <label className="block text-sm">Website URL</label>
            <input
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none"
            />

            <div className="grid grid-cols-2 gap-2">
              {SIZE_PRESETS.map(p => (
                <button
                  key={p.id}
                  onClick={() => {
                    setWidth(p.width);
                    setHeight(p.height);
                  }}
                  className="text-xs px-2 py-1 rounded-lg border border-[var(--card-border)] hover:bg-white/10"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/60">Width</label>
                <input
                  type="number"
                  value={width}
                  onChange={e => setWidth(Number(e.target.value))}
                  className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60">Height</label>
                <input
                  type="number"
                  value={height}
                  onChange={e => setHeight(Number(e.target.value))}
                  className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60">Scale (1-3)</label>
                <input
                  type="number"
                  min={1}
                  max={3}
                  value={scale}
                  onChange={e => setScale(Number(e.target.value))}
                  className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-white/60">Format</label>
                <select
                  value={format}
                  onChange={e => setFormat(e.target.value)}
                  className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none"
                >
                  {FORMAT_OPTIONS.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" checked={fullPage} onChange={e => setFullPage(e.target.checked)} />
              <span>Full page</span>
            </label>

            <div className="pt-3 border-t border-[var(--card-border)] space-y-2">
              <div className="text-xs text-white/60">Save options</div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={selectedFolder}
                  onChange={e => setSelectedFolder(e.target.value as any)}
                  className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none"
                >
                  <option value="all">Folder: All</option>
                  <option value="none">Folder: Unfiled</option>
                  {folders.map(f => (
                    <option key={f.id} value={f.id}>
                      Folder: {f.name}
                    </option>
                  ))}
                </select>
                <input
                  value={tagsInput}
                  onChange={e => setTagsInput(e.target.value)}
                  placeholder="tags (comma-separated)"
                  className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none"
                />
              </div>
            </div>

            <button
              onClick={takeScreenshot}
              disabled={loading}
              className="w-full px-4 py-2 rounded-lg bg-[var(--brand)] text-black font-semibold"
            >
              Take screenshot
            </button>
            {loading && <Loader label="Capturing & saving..." />}
          </div>

          <div className="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 space-y-4 w-full">
            <label className="block text-sm">Mockup device</label>
            <select
              value={mockup}
              onChange={e => setMockup(e.target.value)}
              className="w-full rounded-lg bg-[var(--input)] border border-[var(--card-border)] px-3 py-2 outline-none"
            >
              {MOCKUPS.map(m => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <button
              onClick={buildMockup}
              disabled={!imageUrl || loading}
              className="w-full px-4 py-2 rounded-lg border border-[var(--card-border)] hover:bg-white/10"
            >
              Build mockup from last screenshot
            </button>
          </div>
        </section>

        {/* Previews */}
        <section className="space-y-6">
          <div className="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 w-full">
            <h3 className="text-sm uppercase tracking-wider text-white/60 mb-3">Screenshot Preview</h3>
            <div className="min-h-[260px] rounded-lg bg-[var(--input)] border border-[var(--card-border)] flex items-center justify-center overflow-auto">
              {imageUrl ? (
                <img src={imageUrl} alt="Screenshot" className="max-w-full h-auto" />
              ) : (
                <div className="text-white/50">No screenshot yet.</div>
              )}
            </div>
            {imageUrl && (
              <div className="flex gap-3 mt-3">
                <a
                  href={imageUrl}
                  download={`screenshot.${format === 'pdf' ? 'pdf' : format}`}
                  className="px-3 py-2 text-sm rounded-lg bg-[var(--brand)] text-black font-semibold"
                >
                  Download
                </a>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 w-full">
            <h3 className="text-sm uppercase tracking-wider text-white/60 mb-3">Mockup Preview</h3>
            <div className="min-h-[260px] rounded-lg bg-[var(--input)] border border-[var(--card-border)] flex items-center justify-center overflow-auto">
              {mockupUrl ? (
                <img src={mockupUrl} alt="Mockup" className="max-w-full h-auto" />
              ) : (
                <div className="text-white/50">No mockup yet.</div>
              )}
            </div>
            {mockupUrl && (
              <div className="flex gap-3 mt-3">
                <a
                  href={mockupUrl}
                  download={`mockup.png`}
                  className="px-3 py-2 text-sm rounded-lg bg-[var(--brand)] text-black font-semibold"
                >
                  Download
                </a>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* History */}
      <div className="rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-5 mt-6">
        <h3 className="text-sm uppercase tracking-wider text-white/60 mb-3">History</h3>
        {filteredItems.length === 0 ? (
          <div className="text-white/50">No screenshots yet.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map(it => {
              const ext = it.format === 'pdf' ? 'pdf' : it.format === 'jpeg' ? 'jpg' : it.format;
              const href = '/' + it.fileName;
              return (
                <div key={it.id} className="rounded-xl border border-[var(--card-border)] bg-[var(--input)] overflow-hidden">
                  <a href={'/' + it.fileName} target="_blank" className="block">
                    {it.format.toLowerCase()==='pdf' ? (
                    <div className="w-full h-40 flex items-center justify-center">
                      <span className="text-xs px-2 py-1 rounded-md border border-[var(--card-border)] bg-white/10">PDF</span>
                    </div>
                  ) : (
                    <img src={'/' + it.fileName} alt={it.url} className="w-full h-40 object-cover" />
                  )}
                  </a>
                  <div className="p-3 space-y-2 text-sm">
                    <div className="truncate text-white/80" title={it.url}>{it.url}</div>
                    <div className="text-white/50">{it.width}×{it.height} · {it.format.toUpperCase()}</div>
              <div className="text-white/40" title={it.createdAt}>
                {formatIST(it.createdAt)}
              </div>
                    <div className="flex flex-wrap gap-1">
                      {it.tags.map(t => (
                        <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-white/10 border border-[var(--card-border)]">{t}</span>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button onClick={() => removeItem(it.id)} className="text-xs px-2 py-1 rounded-md border border-[var(--card-border)] hover:bg-white/10">Delete</button>
                      <button
                        onClick={() => {
                          const val = prompt('Edit tags (comma-separated):', it.tags.join(', '));
                          if (val !== null) {
                            const parsed = val.split(',').map(s => s.trim()).filter(Boolean);
                            updateTags(it.id, parsed);
                          }
                        }}
                        className="text-xs px-2 py-1 rounded-md border border-[var(--card-border)] hover:bg-white/10"
                      >
                        Edit tags
                      </button>
                      <button onClick={() => moveItem(it.id)} className="text-xs px-2 py-1 rounded-md border border-[var(--card-border)] hover:bg-white/10">Move</button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
