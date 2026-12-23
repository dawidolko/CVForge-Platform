'use client';
/* Navigation of the content pages: wide menus on a computer, a full-height sheet on a phone. */
import { useEffect, useRef, useState } from 'react';
import type { Locale } from '@/lib/model';
import { otherLang } from '@/lib/routes';
import { SITE_COPY } from '@/content/site';
import { LogoMark } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { Icon } from './ui/icons';

export type NavLink = { href: string; label: string; hint?: string; img?: string };
export type NavGroup = { id: string; label: string; href: string; all: string; wide?: boolean; links: NavLink[]; columns?: { title: string; links: NavLink[] }[]; more?: NavLink[] };

export function SiteHeader({ lang, otherPath, path, groups, direct, builder }: { lang: Locale; otherPath: string; path: string; groups: NavGroup[]; direct: NavLink[]; builder: string }) {
  const t = SITE_COPY[lang];
  const [open, setOpen] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [stuck, setStuck] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const scroll = () => setStuck(scrollY > 4);
    scroll();
    addEventListener('scroll', scroll, { passive: true });
    return () => removeEventListener('scroll', scroll);
  }, []);
  useEffect(() => {
    if (!open && !sheet) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (open) document.getElementById(`nav-${open}`)?.focus(); if (sheet) toggle.current?.focus(); setOpen(null); setSheet(false); }
      if (e.key === 'Tab' && sheet) {
        const all = [...bar.current!.querySelectorAll<HTMLElement>('a,button')].filter((x) => x.offsetParent);
        const [first, last] = [all[0], all[all.length - 1]];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    const down = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setOpen(null); };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', down);
    document.documentElement.classList.toggle('nav-open', sheet);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', down); document.documentElement.classList.remove('nav-open'); };
  }, [open, sheet]);

  const here = (href: string) => (path === href ? 'page' as const : path.startsWith(href) && href !== '/' && href !== '/pl/' ? 'true' as const : undefined);
  const language = <a href={otherPath} hrefLang={otherLang(lang)} lang={otherLang(lang)} className="navlink lang"><Icon name="globe" />{t.other}</a>;
  return (
    <header ref={bar} className={`nav no-print ${stuck ? 'stuck' : ''}`} onBlur={(e) => { if (open && !e.currentTarget.contains(e.relatedTarget)) setOpen(null); }}>
      <div className="wrap navrow">
        <a href={lang === 'pl' ? '/pl/' : '/'} className="brand"><LogoMark /><span>CVForge</span></a>
        <nav aria-label={t.nav} className="navmain">
          <ul>
            {groups.map((g) => (
              <li key={g.id} className={g.wide ? 'wide' : ''}>
                <button id={`nav-${g.id}`} type="button" className="navlink" aria-expanded={open === g.id} aria-controls={`menu-${g.id}`} data-here={here(g.href)} onClick={() => setOpen(open === g.id ? null : g.id)}>{g.label}<Icon name="down" /></button>
                <div id={`menu-${g.id}`} className={`mega ${g.wide ? 'wide' : ''}`} hidden={open !== g.id}>
                  {g.columns && <div className="megacols">{g.columns.map((c) => <div key={c.title}><p>{c.title}</p><ul>{c.links.map((l) => <li key={l.href}><a href={l.href} aria-current={here(l.href)}>{l.label}</a></li>)}</ul></div>)}</div>}
                  {g.links.length > 0 && <ul className={g.links.some((l) => l.img) ? 'pics' : ''}>{g.links.map((l) => <li key={l.href}><a href={l.href} aria-current={here(l.href)}>{l.img && open === g.id && <img src={l.img} alt="" width={56} height={79} />}<span><b>{l.label}</b>{l.hint && <small>{l.hint}</small>}</span></a></li>)}</ul>}
                  <div className="megafoot"><a className="megaall" href={g.href}>{g.all}<Icon name="right" /></a>{g.more?.map((l) => <a key={l.href} href={l.href} onClick={() => setOpen(null)}>{l.label}</a>)}</div>
                </div>
              </li>
            ))}
            {direct.map((l) => <li key={l.href}><a className="navlink" href={l.href} aria-current={here(l.href)}>{l.label}</a></li>)}
          </ul>
        </nav>
        <div className="navend">
          <span className="navwide">{language}</span>
          <ThemeToggle toDark={t.toDark} toLight={t.toLight} />
          <a href={builder} className="btn primary s40">{t.open}</a>
          <button ref={toggle} type="button" className="btn quiet s40 icon navtoggle" aria-expanded={sheet} aria-controls="mobile-menu" aria-label={sheet ? t.close : t.menu} onClick={() => setSheet((v) => !v)}><Icon name={sheet ? 'close' : 'menu'} /></button>
        </div>
      </div>
      <nav id="mobile-menu" className="navsheet" hidden={!sheet} aria-label={t.nav}>
        {direct.map((l) => <a key={l.href} href={l.href} className="big" aria-current={here(l.href)}>{l.label}<Icon name="right" /></a>)}
        {groups.map((g) => (
          <details key={g.id}><summary>{g.label}<Icon name="down" /></summary>
            {g.columns?.map((c) => <div key={c.title}><p>{c.title}</p><ul>{c.links.map((l) => <li key={l.href}><a href={l.href} aria-current={here(l.href)}>{l.label}</a></li>)}</ul></div>)}
            <ul>{[...g.links, ...(g.more ?? [])].map((l) => <li key={l.href}><a href={l.href} aria-current={here(l.href)} onClick={() => setSheet(false)}>{l.label}</a></li>)}<li><a href={g.href}><b>{g.all}</b></a></li></ul></details>
        ))}
        {language}
        <p className="navsup">{t.support.lead}</p>
        <a className="navlink" href="https://github.com/sponsors/dawidolko" target="_blank" rel="noopener noreferrer"><Icon name="heart" />GitHub Sponsors<span className="sr-only"> {t.support.newTab}</span></a>
        <a className="navlink" href="https://buycoffee.to/dawidolko" target="_blank" rel="noopener noreferrer"><Icon name="heart" />buycoffee.to<span className="sr-only"> {t.support.newTab}</span></a>
      </nav>
    </header>
  );
}
