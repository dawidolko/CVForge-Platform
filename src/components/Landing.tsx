/* Home page: the working sheet, what the editor does with real pictures of it, templates, examples, guides and questions. */
import type { Locale } from '@/lib/model';
import { ROUTES, SITE, templateSlug } from '@/lib/routes';
import { templateInfo } from '@/lib/templates';
import { EXAMPLES } from '@/content/examples';
import { GUIDES } from '@/content/guides';
import { SITE_COPY } from '@/content/site';
import { HeroDemo } from './HeroDemo';
import { Faq, JsonLd, Page } from './Page';
import { nb } from '@/lib/labels';
import { Icon } from './ui/icons';

export function Landing({ lang }: { lang: Locale }) {
  const t = SITE_COPY[lang];
  const picks = (['passport', 'sidebar', 'modern', 'executive'] as const).map((id) => ({ id, name: templateInfo(id).name[lang] }));
  return (
    <Page lang={lang} paths={ROUTES.home}>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'CVForge', url: SITE + ROUTES.home[lang], description: t.meta.description, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: lang, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: lang === 'pl' ? 'PLN' : 'USD' }, author: { '@type': 'Person', name: 'Dawid Olko', url: 'https://dawidolko.pl' } }} />
      <section className="hero"><div className="wrap herogrid">
        <div className="herotext"><h1>{nb(t.hero.h1)}</h1><p className="lead">{nb(t.hero.lead)}</p>
          <p className="ctas"><a className="btn primary s44" href={ROUTES.builder[lang]}>{t.hero.cta}</a><a className="btn s44" href={ROUTES.checker[lang]}>{t.hero.second}</a></p></div>
        <HeroDemo lang={lang} picks={picks} t={t.demo} />
      </div></section>
      {t.parts.map((x, i) => (
        <section key={x.img} className={`wrap part ${i % 2 ? 'flip' : ''}`}>
          <div><h2>{nb(x.h)}</h2><p>{nb(x.p)}</p><ul className="ticks">{x.list.map((l) => <li key={l}><Icon name="check" /><span>{nb(l)}</span></li>)}</ul></div>
          <picture className="shot"><img src={`/shots/${x.img}-${lang}.webp`} alt={`${x.h}: ${lang === 'pl' ? 'zrzut z kreatora' : 'screen of the editor'}`} width={1200} height={820} loading="lazy" decoding="async" /></picture>
        </section>
      ))}
      <section className="band"><div className="wrap">
        <div className="sechead"><div><h2>{t.gallery.h}</h2><p>{nb(t.gallery.p)}</p></div><a className="btn s40" href={ROUTES.templates[lang]}>{t.allTemplates}</a></div>
        <ul className="cards six">{(['classic', 'profile', 'quarter', 'signal', 'scholar', 'slate'] as const).map((id) => { const x = templateInfo(id); return <li key={id}><a href={`${ROUTES.templates[lang]}${templateSlug(lang, id)}/`}><img src={`/renders/${id}-${lang}-s.webp`} alt={`${lang === 'pl' ? 'Szablon CV' : 'CV template'}: ${x.name[lang]}`} width={360} height={509} loading="lazy" /><b>{x.name[lang]}</b></a></li>; })}</ul>
      </div></section>
      <section className="wrap split">
        <div><h2>{t.jobs.h}</h2><p>{t.jobs.p}</p><ul className="linkgrid">{EXAMPLES.map((e) => <li key={e.id}><a href={`${ROUTES.examples[lang]}${e[lang].slug}/`}>{e[lang].job}</a></li>)}</ul></div>
        <div><h2>{t.guidesH}</h2><ul className="guidelist">{GUIDES.slice(0, 7).map((g) => <li key={g.id}><a href={`${ROUTES.guides[lang]}${g[lang].slug}/`}><b>{g[lang].name}</b><span>{g[lang].intro.split('. ')[0]}.</span></a></li>)}</ul></div>
      </section>
      <section className="wrap narrow"><h2>{t.table.h}</h2>
        <div className="tablebox" tabIndex={0} role="region" aria-label={t.table.h}><table><thead><tr>{t.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{t.table.rows.map((r) => <tr key={r[0]}><th scope="row">{r[0]}</th>{r.slice(1).map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div>
      </section>
      <div className="wrap narrow"><Faq title={t.faqH} items={t.faq} /></div>
    </Page>
  );
}
