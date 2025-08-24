import "./globals.css";
import ThemeScript from "@/components/ThemeScript";
import ThemeToggle from "@/components/ThemeToggle";
import Link from "next/link";

export const metadata = {
  title: "SnapCanvas — Pixel-perfect website screenshots",
  description: "Capture HD, headerless screenshots of any website, generate device mockups, and export in multiple formats."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <ThemeScript />
        <header className="sticky top-0 z-30 bg-black/30 backdrop-blur border-b border-white/10">
          <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
            <Link href="/" className="font-semibold">SnapCanvas</Link>
            <nav className="flex items-center gap-6 text-sm">
              <Link href="/#features" className="hover:underline">Features</Link>
              <Link href="/#pricing" className="hover:underline">Pricing</Link>
              <ThemeToggle />
              <Link href="/app" className="px-3 py-1.5 rounded-lg bg-[var(--brand)] text-black font-medium">Open App</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="border-t border-white/10 mt-16">
          <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-white/60">
            © {new Date().getFullYear()} SnapCanvas. Built with Next.js + Playwright.
          </div>
        </footer>
      </body>
    </html>
  );
}
