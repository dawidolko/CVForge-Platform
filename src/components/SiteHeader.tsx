'use client';
/* Top bar of the content pages; stays one row on a phone. */
import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/model';
import { otherLang, ROUTES } from '@/lib/routes';
import { SITE_COPY } from '@/content/site';
import { LogoMark } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import NavSupport, { NavSupportMenu } from './support/NavSupport';

export function SiteHeader({ lang, otherPath }: { lang: Locale; otherPath: string }) {
  const t = SITE_COPY[lang];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const links = [
    { href: ROUTES.templates[lang], label: t.templates },
    { href: ROUTES.examples[lang], label: t.examples },
    { href: ROUTES.guides[lang], label: t.guides },
  ];
  const other = (
    <a href={otherPath} hrefLang={otherLang(lang)} lang={otherLang(lang)} className="btn btn-sm">
      {t.other}
    </a>
  );

  return (
    <header className="no-print sticky top-0 z-50 border-b border-line bg-surface">
      <div className="wrap flex items-center gap-2 py-2">
        <a href={ROUTES.home[lang]} className="mr-auto flex min-h-11 items-center gap-2">
          <LogoMark />
          <span className="font-display text-2xl font-black tracking-wide text-ink max-[359px]:sr-only">CVForge</span>
        </a>
        <nav className="hidden items-center gap-1 lg:flex" aria-label={t.nav}>
          {links.map((link) => (
            <a key={link.href} href={link.href} className="rounded-sm px-3 py-2 text-sm font-semibold text-ink-2 hover:bg-surface-2">
              {link.label}
            </a>
          ))}
          <NavSupport text={t.support} />
          {other}
        </nav>
        <a href={ROUTES.builder[lang]} className="btn btn-hot btn-sm whitespace-nowrap">
          {t.open}
        </a>
        <ThemeToggle toDark={t.toDark} toLight={t.toLight} />
        <button type="button" className="btn btn-sm btn-icon lg:hidden" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((v) => !v)}>
          <span className="sr-only">{open ? t.close : t.menu}</span>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="size-5" aria-hidden="true">
            <path d={open ? 'M5 5l10 10M15 5 5 15' : 'M3 5h14M3 10h14M3 15h14'} />
          </svg>
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" className="border-t border-line px-4 py-3 lg:hidden" aria-label={t.nav}>
          <ul>
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="flex min-h-11 items-center text-base font-semibold text-ink">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="my-2">{other}</div>
          <NavSupportMenu text={t.support} />
        </nav>
      )}
    </header>
  );
}
