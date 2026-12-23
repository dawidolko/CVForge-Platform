'use client';
/* Light and dark switch; the inline script applies the saved choice before the first paint. */
import { useEffect, useState } from 'react';
import { Icon } from './ui/icons';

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
    <button type="button" onClick={toggle} aria-label={label} title={label} className={`btn quiet s40 icon ${className}`}><Icon name="sun" /></button>
  );
}
