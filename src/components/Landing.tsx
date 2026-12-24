/*
 * Home page: the working sheet, templates large enough to read, the editor at its real size, examples, guides, file formats and questions.
 * WALL pairs each large template with the CV of another trade; scripts/render-images.mjs draws these pictures and the shots.
 */
import type { Locale, TemplateId } from '@/lib/model';
import { ROUTES, SITE, templateSlug } from '@/lib/routes';
import { templateInfo } from '@/lib/templates';
import { EXAMPLES } from '@/content/examples';
import { GUIDES } from '@/content/guides';
import { SITE_COPY } from '@/content/site';
import { FIELD_NAMES, FIELD_TRADES, FIELDS } from '@/content/trades';
import { HeroDemo } from './HeroDemo';
import { Faq, JsonLd, Page } from './Page';
import { nb } from '@/lib/labels';

const WALL: [TemplateId, string][] = [['sidebar', 'receptionist'], ['gazette', 'teacher'], ['signal', 'graphic-designer'], ['quarter', 'electrician'], ['modern', 'marketing-specialist'], ['portrait', 'cook']];
const SHOTS = { editor: [1344, 780], photo: [660, 520], check: [660, 520] } as const;

export function Landing({ lang }: { lang: Locale }) {
  const t = SITE_COPY[lang];
  const job = (id: string) => EXAMPLES.find((e) => e.id === id)![lang];
  return (
    <Page lang={lang} paths={ROUTES.home}>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'CVForge', url: SITE + ROUTES.home[lang], description: t.meta.description, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: lang, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: lang === 'pl' ? 'PLN' : 'USD' }, author: { '@type': 'Person', name: 'Dawid Olko', url: 'https://dawidolko.pl' } }} />
      <section className="hero"><HeroDemo lang={lang} builder={ROUTES.builder[lang]} t={t.demo}><h1>{nb(t.hero.h1)}</h1><p className="lead">{nb(t.hero.lead)}</p></HeroDemo></section>

      <section className="wrap block">
        <div className="sechead"><h2>{t.gallery.h}</h2><div><p>{nb(t.gallery.p)}</p><a className="btn s44" href={ROUTES.templates[lang]}>{t.allTemplates}</a></div></div>
        <ul className="wall">{WALL.map(([id, trade]) => {
          const x = templateInfo(id);
          return <li key={id}><a href={`${ROUTES.templates[lang]}${templateSlug(lang, id)}/`}><span className="wallpic"><img src={`/renders/wall-${id}-${lang}.webp`} alt={`${lang === 'pl' ? 'Szablon CV' : 'CV template'} ${x.name[lang]}, ${job(trade).job.toLowerCase()}`} width={1240} height={1754} loading="lazy" decoding="async" /></span><b>{x.name[lang]}</b><span className="wallfor">{nb(x.best[lang])}</span></a></li>;
        })}</ul>
      </section>

      <section className="tour"><div className="wrap block">
        <div className="sechead"><h2>{t.partsH}</h2><div><p>{nb(t.partsP)}</p></div></div>
        <div className="tourgrid">{t.parts.map((x) => {
          const [w, h] = SHOTS[x.img as keyof typeof SHOTS];
          const alt = `${x.h}: ${lang === 'pl' ? 'zrzut z kreatora' : 'screen of the editor'}`;
          return (
            <figure key={x.img} className={`tour-${x.img}`}>
              <picture><source media="(max-width: 760px)" srcSet={`/shots/${x.img}-${lang}-phone.webp`} width={390} height={600} /><img src={`/shots/${x.img}-${lang}.webp`} alt={alt} width={w} height={h} loading="lazy" decoding="async" /></picture>
              <figcaption><h3>{nb(x.h)}</h3><p>{nb(x.p)}</p></figcaption>
            </figure>
          );
        })}</div>
      </div></section>

      <section className="wrap block">
        <div className="sechead"><h2>{t.jobs.h}</h2><div><p>{nb(t.jobs.p)}</p></div></div>
        <div className="jobcols">{FIELDS.map((f) => <div key={f}><h3>{FIELD_NAMES[lang][f]}</h3><ul>{FIELD_TRADES[f].map((id) => <li key={id}><a href={`${ROUTES.examples[lang]}${job(id).slug}/`}>{job(id).job}</a></li>)}</ul></div>)}</div>
      </section>
      <section className="wrap block">
        <div className="sechead"><h2>{t.guidesH}</h2><div><a className="btn s44" href={ROUTES.guides[lang]}>{t.allGuides}</a></div></div>
        <ul className="guidelist three-up">{GUIDES.slice(0, 6).map((g) => <li key={g.id}><a href={`${ROUTES.guides[lang]}${g[lang].slug}/`}><b>{g[lang].name}</b><span>{nb(g[lang].intro.split('. ')[0])}.</span></a></li>)}</ul>
      </section>
      <div className="wrap block twins">
        <section><h2>{t.table.h}</h2>
          <div className="tablebox" tabIndex={0} role="region" aria-label={t.table.h}><table><thead><tr>{t.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{t.table.rows.map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th>{r.slice(1).map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div>
        </section>
        <Faq title={t.faqH} items={t.faq} />
      </div>
    </Page>
  );
}
