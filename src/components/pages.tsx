/* Template, example and guide pages. Everything here is plain HTML; the editor's code is never loaded.
   index: The same field first, then the neighbours in the list, so every example is linked from several
   others. */
import type { Locale, TemplateId } from '@/lib/model';
import { dateRange, FONTS, lines } from '@/lib/model';
import { LABELS, levelText, nb } from '@/lib/labels';
import { ROUTES, SITE, templateSlug } from '@/lib/routes';
import { GROUP_NAMES, GROUPS, isSafe, templateInfo, TEMPLATES } from '@/lib/templates';
import { EXAMPLES, findExample } from '@/content/examples';
import { findGuide, GUIDES } from '@/content/guides';
import { PAGE_COPY } from '@/content/pages';
import { toResume } from '@/content/person';
import { FIELD_NAMES, FIELD_TRADES, fieldOf, FIELDS, TRADES } from '@/content/trades';
import { breadcrumbs, Crumbs, Faq, JsonLd, Page } from './Page';

export const templatePaths = (id: TemplateId) => ({ en: `${ROUTES.templates.en}${templateSlug('en', id)}/`, pl: `${ROUTES.templates.pl}${templateSlug('pl', id)}/` });
export const examplePaths = (id: string) => { const e = EXAMPLES.find((x) => x.id === id)!; return { en: `${ROUTES.examples.en}${e.en.slug}/`, pl: `${ROUTES.examples.pl}${e.pl.slug}/` }; };
export const guidePaths = (id: string) => { const g = GUIDES.find((x) => x.id === id)!; return { en: `${ROUTES.guides.en}${g.en.slug}/`, pl: `${ROUTES.guides.pl}${g.pl.slug}/` }; };

const Head = ({ lang, trail, h1, lead, children }: { lang: Locale; trail: [string, string][]; h1: string; lead: string; children?: React.ReactNode }) => (
  <header className="pagehead"><Crumbs lang={lang} trail={trail} /><h1>{nb(h1)}</h1><p className="lead">{nb(lead)}</p>{children}</header>
);
const TemplateCard = ({ lang, id, eager }: { lang: Locale; id: TemplateId; eager?: boolean }) => {
  const x = templateInfo(id);
  return <a href={templatePaths(id)[lang]}><img src={`/renders/${id}-${lang}-s.webp`} alt={PAGE_COPY[lang].templates.alt.replace(':name', x.name[lang])} width={560} height={792} loading={eager ? 'eager' : 'lazy'} /><b>{x.name[lang]}</b><span>{x.blurb[lang]}</span></a>;
};
const ExampleCard = ({ lang, id, eager }: { lang: Locale; id: string; eager?: boolean }) => {
  const x = EXAMPLES.find((e) => e.id === id)!;
  return <a href={examplePaths(id)[lang]}><img src={`/renders/example-${id}-${lang}-s.webp`} alt={x[lang].title} width={560} height={792} loading={eager ? 'eager' : 'lazy'} /><b>{x[lang].job}</b></a>;
};

export function TemplatesIndex({ lang }: { lang: Locale }) {
  const t = PAGE_COPY[lang].templates;
  const trail: [string, string][] = [[t.name, ROUTES.templates[lang]]];
  return (
    <Page lang={lang} paths={ROUTES.templates}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', name: t.h1, itemListElement: TEMPLATES.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name[lang], url: SITE + templatePaths(x.id)[lang] })) }} />
      <div className="wrap"><Head lang={lang} trail={trail} h1={t.h1} lead={t.lead}><nav className="jump" aria-label={t.jump}>{GROUPS.map((g) => <a key={g} href={`#${g}`}>{GROUP_NAMES[lang][g]}</a>)}</nav></Head>
        {GROUPS.map((g, i) => <section key={g} id={g} className="group"><h2>{GROUP_NAMES[lang][g]}</h2><p>{t.groups[g]}</p><ul className="cards">{TEMPLATES.filter((x) => x.group === g).map((x) => <li key={x.id}><TemplateCard lang={lang} id={x.id} eager={i === 0} /></li>)}</ul></section>)}
      </div>
    </Page>
  );
}

export function TemplatePage({ lang, id }: { lang: Locale; id: TemplateId }) {
  const t = PAGE_COPY[lang].templates;
  const info = templateInfo(id);
  const paths = templatePaths(id);
  const trail: [string, string][] = [[t.name, ROUTES.templates[lang]], [info.name[lang], paths[lang]]];
  const others = [...TEMPLATES.filter((x) => x.id !== id && x.group === info.group), ...TEMPLATES.filter((x) => x.id !== id && x.group !== info.group && x.layout === info.layout)].slice(0, 5);
  const used = EXAMPLES.filter((e) => e.template === id).slice(0, 3);
  const f = t.facts;
  const facts: [string, string][] = [
    [f.columns, info.layout === 'single' ? f.one : f.two], [f.photo, { left: f.left, right: f.right, side: f.side }[info.photo.place] + ', ' + f.shapes[info.photo.shape]], [f.fonts, [...new Set([FONTS[info.look.headFont!][0], FONTS[info.look.font!][0]])].join(', ')],
    [f.dates, f.entry[info.entry]], [f.skills, f.tags[info.tags]], [f.parser, isSafe(info) ? f.yes : f.no],
  ];
  return (
    <Page lang={lang} paths={paths}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <div className="wrap duo">
        <div><Head lang={lang} trail={trail} h1={t.one.replace(':name', info.name[lang])} lead={info.blurb[lang]}><p className="ctas"><a className="btn primary s44" href={`${ROUTES.builder[lang]}?template=${id}`}>{t.use}</a></p></Head>
          <div className="prose"><h2>{t.best}</h2><p>{info.best[lang]}</p>
            <table><tbody>{facts.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
            <h2>{t.parser}</h2><p>{isSafe(info) ? t.safe : t.styled} <a href={guidePaths('ats')[lang]}>{t.guide}</a>.</p>
            <h2>{t.change}</h2><p>{t.changeText}</p>
            {used.length > 0 && <><h2>{t.usedIn}</h2><ul>{used.map((e) => <li key={e.id}><a href={examplePaths(e.id)[lang]}>{e[lang].title}</a></li>)}</ul></>}</div></div>
        <img className="bigsheet" src={`/renders/${id}-${lang}.webp`} width={900} height={1273} fetchPriority="high" alt={t.alt.replace(':name', info.name[lang])} />
      </div>
      <section className="band"><div className="wrap"><h2>{t.others}</h2><ul className="cards">{others.map((x) => <li key={x.id}><TemplateCard lang={lang} id={x.id} /></li>)}</ul></div></section>
    </Page>
  );
}

export function ExamplesIndex({ lang }: { lang: Locale }) {
  const t = PAGE_COPY[lang].examples;
  const trail: [string, string][] = [[t.name, ROUTES.examples[lang]]];
  return (
    <Page lang={lang} paths={ROUTES.examples}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'ItemList', name: t.h1, itemListElement: EXAMPLES.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[lang].title, url: SITE + examplePaths(x.id)[lang] })) }} />
      <div className="wrap"><Head lang={lang} trail={trail} h1={t.h1} lead={t.lead}><nav className="jump" aria-label={t.jump}>{FIELDS.map((f) => <a key={f} href={`#${f}`}>{FIELD_NAMES[lang][f]}</a>)}</nav></Head>
        {FIELDS.map((f, i) => <section key={f} id={f} className="group"><h2>{FIELD_NAMES[lang][f]}</h2><ul className="cards">{FIELD_TRADES[f].map((id) => <li key={id}><ExampleCard lang={lang} id={id} eager={i === 0} /></li>)}</ul></section>)}</div>
    </Page>
  );
}

export function ExamplePage({ lang, slug }: { lang: Locale; slug: string }) {
  const t = PAGE_COPY[lang].examples;
  const example = findExample(lang, slug)!;
  const text = example[lang];
  const r = toResume(text.person, lang);
  const L = LABELS[lang];
  const paths = examplePaths(example.id);
  const trail: [string, string][] = [[t.name, ROUTES.examples[lang]], [text.job, paths[lang]]];
  const trade = TRADES[lang][example.id];
  const index = EXAMPLES.indexOf(example);
  const near = FIELD_TRADES[fieldOf(example.id)].filter((id) => id !== example.id);
  const others = [...near, ...EXAMPLES.map((_, n) => EXAMPLES[(index + n + 1) % EXAMPLES.length].id).filter((id) => id !== example.id && !near.includes(id))].slice(0, 5);
  const of = (id: string) => r.sections.find((s) => s.id === id)!;
  return (
    <Page lang={lang} paths={paths}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <div className="wrap duo">
        <div><Head lang={lang} trail={trail} h1={text.title} lead={text.intro}><p className="ctas"><a className="btn primary s44" href={`${ROUTES.builder[lang]}?example=${example.id}`}>{t.use}</a></p></Head>
          <div className="prose"><h2>{t.advice.replace(':job', text.job)}</h2><ul>{text.advice.map((a) => <li key={a}>{nb(a)}</li>)}</ul>
            <h2>{t.words}</h2><p>{t.wordsText}</p><ul className="wordlist">{trade.words.map((w) => <li key={w}>{w}</li>)}</ul>
            <h2>{t.pairs}</h2><p>{t.pairsText}</p><div className="tablebox pairs" tabIndex={0} role="region" aria-label={t.pairs}><table><thead><tr><th scope="col">{t.weak}</th><th scope="col">{t.better}</th></tr></thead><tbody>{trade.pairs.map(([a, b]) => <tr key={a}><td>{nb(a)}</td><td>{nb(b)}</td></tr>)}</tbody></table></div>
            <h2>{t.text}</h2><p><strong>{r.contact.fullName}</strong>, {r.contact.jobTitle}. {r.contact.location}</p>
            <h3>{L.sections.summary}</h3><p>{of('sum').text}</p>
            <h3>{L.sections.experience}</h3>{of('exp').entries.map((e) => <div key={e.id}><p><strong>{e.title}</strong>, {e.org} ({dateRange(e, L.present)})</p><ul>{lines(e.text).map((l) => <li key={l}>{l}</li>)}</ul></div>)}
            <h3>{L.sections.education}</h3><ul>{of('edu').entries.map((e) => <li key={e.id}>{e.title}, {e.org} ({dateRange(e, L.present)})</li>)}</ul>
            <h3>{L.sections.skills}</h3><p>{of('ski').entries.map((s) => s.title).join(', ')}</p>
            <h3>{L.sections.languages}</h3><p>{of('lan').entries.map((s) => [s.title, levelText(s.level, lang)].filter(Boolean).join(' ')).join(', ')}</p>
            <p><a className="more" href={templatePaths(example.template)[lang]}>{t.template.replace(':name', templateInfo(example.template).name[lang])}</a><a className="more" href={guidePaths('write')[lang]}>{GUIDES[0][lang].name}</a><a className="more" href={ROUTES.checker[lang]}>{t.check}</a></p><Faq title={t.faq} items={trade.faq} /></div></div>
        <img className="bigsheet" src={`/renders/example-${example.id}-${lang}.webp`} width={900} height={1273} fetchPriority="high" alt={t.alt.replace(':job', text.job).replace(':name', text.person.name)} />
      </div>
      <section className="band"><div className="wrap"><h2>{t.others}</h2><ul className="cards">{others.map((x) => <li key={x}><ExampleCard lang={lang} id={x} /></li>)}</ul></div></section>
    </Page>
  );
}

export function GuidesIndex({ lang }: { lang: Locale }) {
  const t = PAGE_COPY[lang].guides;
  const trail: [string, string][] = [[t.name, ROUTES.guides[lang]]];
  return (
    <Page lang={lang} paths={ROUTES.guides}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <div className="wrap"><Head lang={lang} trail={trail} h1={t.h1} lead={t.lead} /><ul className="guidelist two-up">{GUIDES.map((g) => <li key={g.id}><a href={guidePaths(g.id)[lang]}><b>{g[lang].name}</b><span>{g[lang].description}</span></a></li>)}</ul></div>
    </Page>
  );
}

export function GuidePage({ lang, slug }: { lang: Locale; slug: string }) {
  const t = PAGE_COPY[lang].guides;
  const guide = findGuide(lang, slug)!;
  const g = guide[lang];
  const paths = guidePaths(guide.id);
  const trail: [string, string][] = [[t.name, ROUTES.guides[lang]], [g.name, paths[lang]]];
  const id = (i: number) => `s${i + 1}`;
  const pic = guide.picture ?? 'classic';
  return (
    <Page lang={lang} paths={paths}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.description, inLanguage: lang, mainEntityOfPage: SITE + paths[lang], image: `${SITE}/og/guide-${guide.id}-${lang}.jpg`, author: { '@type': 'Person', name: 'Dawid Olko', url: 'https://dawidolko.pl' } }} />
      <div className="wrap guide">
        <aside><nav aria-label={t.toc}><b>{t.toc}</b><ol>{g.sections.map((s, i) => <li key={s.h}><a href={`#${id(i)}`}>{s.h}</a></li>)}</ol></nav></aside>
        <article className="prose"><Head lang={lang} trail={trail} h1={g.h1} lead={g.intro}><p className="ctas"><a className="btn primary s44" href={ROUTES.builder[lang] + (guide.open ?? '')}>{t.cta}</a></p></Head>
          <figure><a href={templatePaths(pic)[lang]}><img src={`/renders/${pic}-${lang}-s.webp`} width={560} height={792} alt={PAGE_COPY[lang].templates.alt.replace(':name', templateInfo(pic).name[lang])} fetchPriority="high" /></a><figcaption>{PAGE_COPY[lang].templates.one.replace(':name', templateInfo(pic).name[lang])}</figcaption></figure>
          {g.sections.map((s, i) => (
            <section key={s.h} id={id(i)}><h2>{s.h}</h2>{s.p?.map((p) => <p key={p}>{nb(p)}</p>)}{s.list && <ul>{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
              {s.table && <div className="tablebox" tabIndex={0} role="region" aria-label={s.h}><table><thead><tr>{s.table[0].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{s.table.slice(1).map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th>{r.slice(1).map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody></table></div>}
              {s.quote && <blockquote lang={guide.id === 'clause' ? 'pl' : undefined}>{s.quote}</blockquote>}</section>
          ))}
          {g.faq && <Faq title={t.faq} items={g.faq} />}
          {g.sources && <section><h2>{t.sources}</h2><ul>{g.sources.map(([name, url]) => <li key={url + name}><a href={url} rel="noopener noreferrer">{name}</a></li>)}</ul></section>}
          <h2>{t.more}</h2><p>{GUIDES.filter((x) => x.id !== guide.id).slice(0, 6).map((x) => <a className="more" key={x.id} href={guidePaths(x.id)[lang]}>{x[lang].name}</a>)}<a className="more" href={ROUTES.examples[lang]}>{PAGE_COPY[lang].examples.h1}</a><a className="more" href={ROUTES.checker[lang]}>{PAGE_COPY[lang].examples.check}</a></p>
        </article>
      </div>
    </Page>
  );
}
export { toResume, findExample };
