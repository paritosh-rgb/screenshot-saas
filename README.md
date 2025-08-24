# SnapCanvas (Website Screenshot + Mockups SaaS)

A Next.js app that captures HD screenshots of any website without browser chrome, exports in multiple formats, and builds device mockups (iPhone 16, Samsung S24 Ultra, MacBook Air) using server-side compositing with Sharp.

## Features
- Playwright-powered screenshots (PNG, JPEG, WebP, PDF)
- Preset sizes + custom width/height
- Scale factor for crisper images
- Full-page capture
- Loader UI while rendering
- One-click mockup generation (server-side Sharp composite)
- Simple landing page with pricing section

## Getting Started
```bash
npm install
npm run dev
```
Make sure Playwright's Chromium is installed automatically by postinstall. If not:
```bash
npx playwright install chromium
```

Open http://localhost:3000 and use the **Open App** button.

### Environment
No special env vars required by default.

### Mockups
The repository ships with **placeholder** mockup frames in `public/mockups`. Replace them with legally-licensed transparent PNGs of the real devices. Update screen coordinates in `lib/presets.js` if you use different assets.

### Deployment
- Works on Node-based hosts. For serverless, consider using a Chromium build suitable for your platform, or a screenshot microservice.
- Add auth/billing later as needed.
