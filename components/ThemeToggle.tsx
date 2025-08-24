'use client';
import { useEffect, useState } from 'react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light'|'dark'>('dark');

  useEffect(() => {
    const t = (localStorage.getItem('snap-theme') as 'light'|'dark') || 'dark';
    setTheme(t);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('snap-theme', theme);
  }, [theme]);

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="px-3 py-1.5 rounded-lg border border-white/10 text-sm hover:bg-white/5"
      aria-label="Toggle theme"
      title="Toggle theme"
    >
      {theme === 'dark' ? '☾ Dark' : '☀︎ Light'}
    </button>
  );
}
