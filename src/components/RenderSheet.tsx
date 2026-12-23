'use client';
/* Draws one template or example at full size, or all templates side by side, chosen by the query string. For scripts only. */
import { useEffect, useState } from 'react';
import type { Locale, TemplateId } from '@/lib/model';
import { EXAMPLES, templateSettings } from '@/content/examples';
import { toResume } from '@/content/person';
import { sampleResume } from '@/content/sample';
import { TEMPLATES } from '@/lib/templates';
import { Sheet } from './cv/Sheet';

export function RenderSheet() {
  const [query, setQuery] = useState<URLSearchParams | null>(null);
  useEffect(() => setQuery(new URLSearchParams(window.location.search)), []);
  if (!query) return null;
  const lang = (query.get('lang') === 'pl' ? 'pl' : 'en') as Locale;
  const example = EXAMPLES.find((e) => e.id === query.get('example'));
  const resume = example ? toResume(example[lang].person, lang) : sampleResume(lang);
  if (query.get('plain')) resume.photo = { ...resume.photo, src: '' };
  if (query.has('all')) return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 14, padding: 14, background: '#c9ced6' }}>{TEMPLATES.map((t) => <div key={t.id} className="thumb"><Sheet resume={resume} settings={templateSettings(t.id)} lang={lang} /></div>)}</div>;
  const id = (query.get('template') as TemplateId | null) ?? example?.template ?? 'classic';
  return <div id="render" className="sheet" style={{ height: '297mm', overflow: 'hidden' }}><Sheet resume={resume} settings={templateSettings(id)} lang={lang} /></div>;
}
