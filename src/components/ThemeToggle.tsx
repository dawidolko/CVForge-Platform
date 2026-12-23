'use client';
/* Light and dark switch; the inline script applies the saved choice before the first paint. */
import { useEffect, useState } from 'react';

export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('cvforge:theme');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

export function ThemeToggle({ toDark, toLight, className = '' }: { toDark: string; toLight: string; className?: string }) {
  const [theme, setTheme] = useState('light');
  useEffect(() => setTheme(document.documentElement.getAttribute('data-theme') ?? 'light'), []);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('cvforge:theme', next);
    } catch {
      /* Private mode: the choice simply will not survive a reload. */
    }
  }

  const label = theme === 'dark' ? toLight : toDark;
  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className={`btn btn-sm btn-icon ${className}`}>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="size-4" aria-hidden="true">
        <circle cx="10" cy="10" r="7" />
        <path d="M10 3a7 7 0 0 1 0 14Z" fill="currentColor" />
      </svg>
    </button>
  );
}
