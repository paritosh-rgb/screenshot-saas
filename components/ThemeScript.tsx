export default function ThemeScript() {
  const code = `
    try {
      const t = localStorage.getItem('snap-theme') || 'dark';
      document.documentElement.setAttribute('data-theme', t);
    } catch {}
  `;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
