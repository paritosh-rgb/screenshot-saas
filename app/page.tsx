import Link from "next/link";

export default function Page() {
  return (
    <main>
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-10">
        <div className="grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              HD website screenshots. <span className="text-[var(--brand)]">Zero chrome.</span>
            </h1>
            <p className="text-white/70 mt-5 text-lg">
              Paste any URL and capture pixel-perfect screenshots without browser bars.
              Export as PNG, JPEG, WebP or PDF. Plus: instant iPhone, Android and MacBook mockups.
            </p>
            <div className="mt-8 flex items-center gap-4">
              <Link href="/app" className="px-5 py-3 rounded-xl bg-[var(--brand)] text-black font-semibold">
                Try the App
              </Link>
              <a href="#features" className="px-5 py-3 rounded-xl border border-white/20 hover:bg-white/5">
                See features
              </a>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/0 p-2">
            <div className="aspect-[16/10] rounded-xl bg-black/50 flex items-center justify-center text-white/60">
              App preview goes here
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-4 py-16 grid md:grid-cols-3 gap-6">
        {[
          ["Multiple formats", "PNG, JPEG, WebP, and PDF export ready."],
          ["Device mockups", "iPhone 16, Samsung S24 Ultra, and MacBook Air."],
          ["Presets + custom sizes", "One-click screen sizes or your own dims."],
          ["Smart loader", "Visual feedback while screenshots render."],
          ["Quality controls", "Scale factor & full-page options for crispness."],
          ["API-ready", "Modular backend easily extends to your billing/auth."]
        ].map(([t, d]) => (
          <div key={t} className="rounded-xl border border-white/10 bg-white/5 p-5">
            <h3 className="font-semibold mb-2">{t}</h3>
            <p className="text-white/70 text-sm">{d}</p>
          </div>
        ))}
      </section>

      <section id="pricing" className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="text-3xl font-bold mb-3">Simple pricing</h2>
        <p className="text-white/70">Start free. Upgrade when you scale.</p>
        <div className="mt-8 grid sm:grid-cols-2 gap-6">
          <div className="rounded-xl border border-white/10 bg-white/5 p-6">
            <h3 className="text-xl font-semibold">Free</h3>
            <p className="text-white/70 mt-1">100 screenshots/month</p>
            <p className="text-4xl font-bold mt-4">₹0</p>
            <Link href="/app" className="mt-6 inline-block px-4 py-2 rounded-lg bg-[var(--brand)] text-black font-semibold">Get started</Link>
          </div>
          <div className="rounded-xl border border-[var(--brand)] bg-white/5 p-6">
            <h3 className="text-xl font-semibold">Pro</h3>
            <p className="text-white/70 mt-1">Unlimited, priority render</p>
            <p className="text-4xl font-bold mt-4">₹799<span className="text-base font-medium text-white/60">/mo</span></p>
            <Link href="/app" className="mt-6 inline-block px-4 py-2 rounded-lg bg-[var(--brand)] text-black font-semibold">Upgrade</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
