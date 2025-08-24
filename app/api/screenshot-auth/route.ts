import { NextRequest } from 'next/server';
import { chromium, Cookie } from 'playwright';

export const runtime = 'nodejs';

function ok(data: any, type = 'application/json') {
  return new Response(type === 'application/json' ? JSON.stringify(data) : data, {
    headers: { 'Content-Type': type, 'Access-Control-Allow-Origin': '*' },
  });
}

function bad(msg: string, code = 400) {
  return new Response(msg, { status: code, headers: { 'Access-Control-Allow-Origin': '*' } });
}

export async function OPTIONS() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

type CaptureBody = {
  url: string;
  width?: number;
  height?: number;
  format?: 'png'|'jpeg'|'webp'|'pdf';
  scale?: number;
  fullPage?: boolean;
  cookieHeader?: string;
  cookies?: Cookie[];
  headers?: Record<string,string>;
};

async function captureWithAuth(opts: Required<Pick<CaptureBody,'url'>> & Omit<CaptureBody,'url'>) {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: opts.width ?? 1920, height: opts.height ?? 1080 },
    deviceScaleFactor: Math.max(1, Math.min(3, opts.scale ?? 1)),
    extraHTTPHeaders: opts.headers,
  });

  // If cookies[] present, set them first
  if (opts.cookies && opts.cookies.length) {
    // Normalize domain if missing leading dot
    const normalized = opts.cookies.map(c => ({
      ...c,
      domain: c.domain || new URL(opts.url).hostname,
      path: c.path || '/',
    }));
    await context.addCookies(normalized);
  }

  const page = await context.newPage();

  // If cookieHeader provided, set it via route interception for first request
  if (opts.cookieHeader && opts.cookieHeader.trim()) {
    await page.route('**/*', async (route) => {
      const headers = { ...route.request().headers(), 'cookie': opts.cookieHeader as string };
      await route.continue({ headers });
    });
  }

  await page.goto(opts.url, { waitUntil: 'networkidle' });

  if ((opts.format ?? 'png') === 'pdf') {
    const pdf = await page.pdf({
      width: `${opts.width ?? 1920}px`,
      height: `${opts.height ?? 1080}px`,
      printBackground: true,
    });
    await browser.close();
    return new Response(pdf, { headers: { 'Content-Type': 'application/pdf' } });
  } else {
    const buffer = await page.screenshot({ fullPage: !!opts.fullPage, type: (opts.format ?? 'png') as any });
    await browser.close();
    // Map type for response
    const type = (opts.format ?? 'png') === 'jpeg' ? 'image/jpeg' :
                 (opts.format ?? 'png') === 'webp' ? 'image/webp' : 'image/png';
    return new Response(buffer, { headers: { 'Content-Type': type } });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get('url');
  if (!url || !/^https?:\/\//i.test(url)) return bad('Invalid URL', 400);

  const width = Number(searchParams.get('width') || '1920');
  const height = Number(searchParams.get('height') || '1080');
  const format = (searchParams.get('format') || 'png').toLowerCase() as CaptureBody['format'];
  const scale = Math.max(1, Math.min(3, Number(searchParams.get('scale') || '1')));
  const fullPage = searchParams.get('fullPage') === 'true';
  const cookieHeader = searchParams.get('cookieHeader') || undefined;
  const headers = searchParams.get('headers') ? JSON.parse(searchParams.get('headers')!) as Record<string,string> : undefined;

  return captureWithAuth({ url, width, height, format, scale, fullPage, cookieHeader, headers });
}

export async function POST(req: NextRequest) {
  const contentType = req.headers.get('content-type') || '';
  let body: CaptureBody | null = null;

  if (contentType.includes('application/json')) {
    body = await req.json();
  } else if (contentType.includes('application/x-www-form-urlencoded')) {
    const form = await req.formData();
    body = Object.fromEntries(form) as unknown as CaptureBody;
    if (typeof body.cookies === 'string') {
      try { body.cookies = JSON.parse(body.cookies as any) } catch {}
    }
    if (typeof body.headers === 'string') {
      try { body.headers = JSON.parse(body.headers as any) } catch {}
    }
  } else {
    return bad('Unsupported Content-Type', 415);
  }

  if (!body?.url || !/^https?:\/\//i.test(body.url)) return bad('Invalid URL', 400);

  return captureWithAuth({
    url: body.url,
    width: body.width ?? 1920,
    height: body.height ?? 1080,
    format: (body.format ?? 'png') as any,
    scale: body.scale ?? 1,
    fullPage: !!body.fullPage,
    cookieHeader: body.cookieHeader,
    cookies: body.cookies,
    headers: body.headers,
  });
}
