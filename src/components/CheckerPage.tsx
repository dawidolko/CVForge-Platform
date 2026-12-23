/* The page of the CV check: the tool on top, then what it looks at and why. */
import type { Locale } from '@/lib/model';
import { AREAS, RULES } from '@/lib/check';
import { AREA_TEXT } from '@/lib/check/texts';
import { ROUTES, SITE } from '@/lib/routes';
import { GUIDES } from '@/content/guides';
import { SITE_COPY } from '@/content/site';
import { CheckDrop } from './CheckDrop';
import { breadcrumbs, Crumbs, Faq, JsonLd, Page } from './Page';

export function CheckerPage({ lang }: { lang: Locale }) {
  const copy = SITE_COPY[lang];
  const { h1, title, description, lead, whatH, what, head, ex, sampleH, sample, faq, ...tool } = copy.check;
  void title;
  const trail: [string, string][] = [[copy.checker, ROUTES.checker[lang]]];
  return (
    <Page lang={lang} paths={ROUTES.checker}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebApplication', name: h1, url: SITE + ROUTES.checker[lang], description, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: lang, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: lang === 'pl' ? 'PLN' : 'USD' } }} />
      <div className="wrap narrow pagehead"><Crumbs lang={lang} trail={trail} /><h1>{h1}</h1><p className="lead">{lead}</p><CheckDrop lang={lang} t={tool} builder={ROUTES.builder[lang]} /></div>
      <div className="wrap narrow prose">
        <h2>{whatH}</h2><p>{what}</p>
        <div className="tablebox" tabIndex={0} role="region" aria-label={whatH}><table><thead><tr>{head.map((x) => <th key={x} scope="col">{x}</th>)}</tr></thead><tbody>{AREAS.map((a) => <tr key={a}><th scope="row">{AREA_TEXT[lang][a][0]}</th><td>{RULES.filter((r) => r.area === a && (!r.only || r.only === lang)).length}</td><td>{ex[a]}</td></tr>)}</tbody></table></div>
        <h2>{sampleH}</h2><dl className="beforeafter">{sample.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <p>{GUIDES.filter((g) => ['ats', 'write'].includes(g.id)).map((g) => <a key={g.id} className="more" href={`${ROUTES.guides[lang]}${g[lang].slug}/`}>{g[lang].name}</a>)}</p>
      </div>
      <div className="wrap narrow"><Faq title={copy.faqH} items={faq} /></div>
    </Page>
  );
}
