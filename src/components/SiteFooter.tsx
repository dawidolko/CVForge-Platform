/* Footer with internal links to every section, the support links and the install button. */
import type { Locale } from '@/lib/model';
import { otherLang, ROUTES, templateSlug } from '@/lib/routes';
import { TEMPLATES } from '@/lib/templates';
import { EXAMPLES } from '@/content/examples';
import { GUIDES } from '@/content/guides';
import { SITE_COPY } from '@/content/site';
import SupportLinks from './support/SupportLinks';

function Column({ title, href, links }: { title: string; href: string; links: [string, string][] }) {
  return (
    <div>
      <p className="font-display text-xl font-extrabold text-[#fbf5ee]">
        <a href={href} className="inline-flex min-h-11 items-center">{title}</a>
      </p>
      <ul>
        {links.map(([url, label]) => (
          <li key={url}>
            <a href={url} className="inline-flex min-h-8 items-center text-sm underline-offset-4 hover:text-glow hover:underline pointer-coarse:min-h-11">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter({ lang, otherPath }: { lang: Locale; otherPath: string }) {
  const t = SITE_COPY[lang];
  return (
    <footer className="site-footer-clear on-soot no-print bg-soot pt-12 pb-40 text-ash">
      <div className="wrap grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <Column title={t.templates} href={ROUTES.templates[lang]} links={TEMPLATES.map((x) => [`${ROUTES.templates[lang]}${templateSlug(lang, x.id)}/`, x.name[lang]])} />
        <Column title={t.examples} href={ROUTES.examples[lang]} links={EXAMPLES.map((x) => [`${ROUTES.examples[lang]}${x[lang].slug}/`, x[lang].job])} />
        <Column title={t.guides} href={ROUTES.guides[lang]} links={GUIDES.map((x) => [`${ROUTES.guides[lang]}${x[lang].slug}/`, x[lang].name])} />
        <div>
          <p className="max-w-xs text-sm">{t.footer.about}</p>
          <ul className="mt-3 text-sm">
            <li><a className="inline-flex min-h-11 items-center underline underline-offset-4" href={ROUTES.builder[lang]}>{t.open}</a></li>
            <li><a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://dawidolko.pl">{t.footer.author}: Dawid Olko</a></li>
            <li><a className="inline-flex min-h-11 items-center underline underline-offset-4" href="https://github.com/dawidolko/CVForge-Platform">{t.footer.code}</a></li>
            <li><a className="inline-flex min-h-11 items-center underline underline-offset-4" href={otherPath} hrefLang={otherLang(lang)} lang={otherLang(lang)}>{t.other}</a></li>
          </ul>
        </div>
      </div>
      <div className="site-support wrap mt-8">
        <SupportLinks text={t.support} />
      </div>
      <p className="wrap mt-6 text-xs">
        © {new Date().getFullYear()} Dawid Olko. {t.footer.rights} {t.footer.madeUp}
      </p>
    </footer>
  );
}
