# Authenticated Screenshot Capture

This project now supports capturing pages that require login **without changing the UI**.

## New endpoint
`/api/screenshot-auth`

### Send Cookies
You can provide cookies in **either** of two ways:

1) As a single `Cookie` header (string) via `cookieHeader`:
```bash
curl -G "http://localhost:3000/api/screenshot-auth"   --data-urlencode "url=https://example.com/dashboard"   --data-urlencode "width=1366"   --data-urlencode "height=768"   --data-urlencode "format=png"   --data-urlencode "cookieHeader=SESSIONID=abc123; other=value"
  -o shot.png
```

2) As an array of Playwright cookies via POST JSON:
```bash
curl -X POST "http://localhost:3000/api/screenshot-auth"   -H "Content-Type: application/json"   -d '{
    "url": "https://example.com/dashboard",
    "width": 1366, "height": 768, "format": "png",
    "cookies": [
      { "name": "SESSIONID", "value": "abc123", "domain": "example.com", "path": "/" }
    ],
    "headers": { "X-Requested-With": "screenshot-saas" }
  }' -o shot.png
```

### Tip: Use existing Headers UI (if present)
If your UI already has a **custom headers** field, add a header named exactly `Cookie` with your cookie string,
and point the fetch call to `/api/screenshot-auth` instead of `/api/screenshot`.

No other UI changes are required.
