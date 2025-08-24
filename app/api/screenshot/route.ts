import { NextRequest } from 'next/server';
import { chromium } from 'playwright';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get('url');
  const width = Number(searchParams.get('width') || 1920);
  const height = Number(searchParams.get('height') || 1080);
  const format = (searchParams.get('format') || 'png').toLowerCase() as 'png'|'jpeg'|'webp'|'pdf';
  const scale = Math.max(1, Math.min(3, Number(searchParams.get('scale') || 1)));
  const fullPage = searchParams.get('fullPage') === 'true';

  if (!url || !/^https?:\/\//i.test(url)) {
    return new Response('Invalid URL', { status: 400 });
  }

  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: scale
  });
  const page = await ctx.newPage();

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
    // Hide scrollbars to avoid "browser chrome"
    await page.addStyleTag({ content: `*::-webkit-scrollbar{display:none}` });
    if (format === 'pdf') {
      const pdf = await page.pdf({ printBackground: true, pageRanges: '1', width: `${width}px`, height: `${height}px` });
      await browser.close();
      return new Response(pdf, { headers: { 'Content-Type': 'application/pdf' } });
    } else {
      const buffer = await page.screenshot({ fullPage, type: format === 'jpeg' ? 'jpeg' : 'png', quality: format === 'jpeg' ? 90 : undefined });
      // Convert to requested format if needed
      if (format === 'png') {
        await browser.close();
        return new Response(buffer, { headers: { 'Content-Type': 'image/png' } });
      } else if (format === 'jpeg') {
        await browser.close();
        return new Response(buffer, { headers: { 'Content-Type': 'image/jpeg' } });
      } else if (format === 'webp') {
        const { toWebP } = await import('@/utils/convert');
        const webp = await toWebP(buffer);
        await browser.close();
        return new Response(webp, { headers: { 'Content-Type': 'image/webp' } });
      } else {
        await browser.close();
        return new Response(buffer, { headers: { 'Content-Type': 'application/octet-stream' } });
      }
    }
  } catch (e:any) {
    await browser.close();
    return new Response(e?.message || 'Failed to capture', { status: 500 });
  }
}
