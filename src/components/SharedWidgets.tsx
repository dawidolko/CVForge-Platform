'use client';
/* Adds the shared accessibility panel and support button once React has taken over the page; earlier, their elements would disturb hydration. They stand on the right, away from where lines of text and controls begin. */
import { useEffect } from 'react';

export function SharedWidgets() {
  useEffect(() => {
    for (const [src, accent] of [['/a11y/a11y-panel.js', '#0e6b54'], ['/support/support-button.js', '']]) {
      if (document.querySelector(`script[src="${src}"]`)) continue;
      const script = Object.assign(document.createElement('script'), { src, async: false });
      script.dataset.position = 'right';
      if (accent) script.dataset.accent = accent;
      document.body.appendChild(script);
    }
  }, []);
  return null;
}
