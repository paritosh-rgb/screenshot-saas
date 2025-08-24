export const SIZE_PRESETS = [
  { id: "1080p", label: "Desktop 1920x1080", width: 1920, height: 1080 },
  { id: "laptop", label: "Laptop 1440x900", width: 1440, height: 900 },
  { id: "tablet", label: "Tablet 1024x1366", width: 1024, height: 1366 },
  { id: "mobile", label: "Mobile 390x844", width: 390, height: 844 }
];

export const FORMAT_OPTIONS = [
  { id: "png", label: "PNG" },
  { id: "jpeg", label: "JPEG" },
  { id: "webp", label: "WebP" },
  { id: "pdf", label: "PDF (full page only)" }
];

// Mockup metadata: image path and the screen area where the screenshot should be placed (x,y,width,height)
// NOTE: The bundled images are placeholders. Replace with legally-licensed transparent PNGs with matching names.
export const MOCKUPS = [
  {
    id: "iphone16",
    label: "iPhone 16",
    image: "/mockups/iphone16.png",
    screen: { x: 140, y: 220, width: 828, height: 1792 }
  },
  {
    id: "s24ultra",
    label: "Samsung S24 Ultra",
    image: "/mockups/s24ultra.png",
    screen: { x: 120, y: 160, width: 840, height: 1820 }
  },
  {
    id: "macbookair",
    label: "MacBook Air",
    image: "/mockups/macbookair.png",
    screen: { x: 130, y: 120, width: 1920, height: 1200 }
  }
];
