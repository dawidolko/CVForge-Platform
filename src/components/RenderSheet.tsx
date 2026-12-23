'use client';
/* Draws one template or example at full size, chosen by the query string. */
import { useEffect, useState } from 'react';
import type { Locale, TemplateId } from '@/lib/model';
import { EXAMPLES, templateSettings } from '@/content/examples';
import { toResume } from '@/content/person';
import { Sheet } from './cv/Sheet';

export function RenderSheet() {
  const [query, setQuery] = useState<URLSearchParams | null>(null);
  useEffect(() => setQuery(new URLSearchParams(window.location.search)), []);
  if (!query) return null;
  const lang = (query.get('lang') === 'pl' ? 'pl' : 'en') as Locale;
  const example = EXAMPLES.find((e) => e.id === query.get('example')) ?? EXAMPLES[11];
  const id = (query.get('template') as TemplateId | null) ?? example.template;
  return (
    <div id="render" className="sheet" style={{ height: '297mm', overflow: 'hidden' }}>
      <Sheet resume={toResume(example[lang].person, lang)} settings={templateSettings(id)} lang={lang} />
    </div>
  );
}
