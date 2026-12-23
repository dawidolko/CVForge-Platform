/* Footer with internal links to every section, the support links and the install button. */
import type { Locale } from '@/lib/model';
import { otherLang, ROUTES, templateSlug } from '@/lib/routes';
import { GROUPS, GROUP_NAMES, TEMPLATES } from '@/lib/templates';
import { EXAMPLES } from '@/content/examples';
import { GUIDES } from '@/content/guides';
import { SITE_COPY } from '@/content/site';
import { LogoMark } from './Logo';
import SupportLinks from './support/SupportLinks';

export function SiteFooter({ lang, otherPath }: { lang: Locale; otherPath: string }) {
  const t = SITE_COPY[lang];
  const column = (title: string, href: string, links: [string, string][]) => (
    <div><h2><a href={href}>{title}</a></h2><ul>{links.map(([url, label]) => <li key={url}><a href={url}>{label}</a></li>)}</ul></div>
  );
  return (
    <footer className="foot no-print">
      <div className="wrap footgrid">
        <div className="footabout"><a href={ROUTES.home[lang]} className="brand"><LogoMark /><span>CVForge</span></a><p>{t.footer.about}</p><div className="site-support"><SupportLinks text={t.support} /></div></div>
        {column(t.templates, ROUTES.templates[lang], GROUPS.map((g) => { const x = TEMPLATES.find((y) => y.group === g)!; return [`${ROUTES.templates[lang]}${templateSlug(lang, x.id)}/`, GROUP_NAMES[lang][g]]; }))}
        {column(t.examples, ROUTES.examples[lang], EXAMPLES.slice(0, 9).map((x) => [`${ROUTES.examples[lang]}${x[lang].slug}/`, x[lang].job]))}
        {column(t.guides, ROUTES.guides[lang], [[ROUTES.checker[lang], t.checker], ...GUIDES.map((x): [string, string] => [`${ROUTES.guides[lang]}${x[lang].slug}/`, x[lang].name])])}
      </div>
      <div className="wrap footend"><p>© {new Date().getFullYear()} <a href="https://dawidolko.pl">Dawid Olko</a>. {t.footer.madeUp}</p><p><a href="https://github.com/dawidolko/CVForge-Platform">{t.footer.code}</a> <a href={otherPath} hrefLang={otherLang(lang)} lang={otherLang(lang)}>{t.other}</a></p></div>
    </footer>
  );
}
