/* Template, example and guide pages: shared by both languages, all text present without scripts. */
import type { Locale, TemplateId } from '@/lib/model';
import { dateRange, descriptionLines } from '@/lib/model';
import { ROUTES, SITE, templateSlug } from '@/lib/routes';
import { TEMPLATES, templateInfo } from '@/lib/templates';
import { LABELS } from '@/lib/labels';
import { EXAMPLES, findExample } from '@/content/examples';
import { toResume } from '@/content/person';
import { GUIDES, findGuide } from '@/content/guides';
import { PAGE_COPY } from '@/content/pages';
import { Page, Crumbs, JsonLd, breadcrumbs } from './Page';
import { TemplateCard } from './Landing';

export const templatePaths = (id: TemplateId) => ({ en: `${ROUTES.templates.en}${templateSlug('en', id)}/`, pl: `${ROUTES.templates.pl}${templateSlug('pl', id)}/` });
export const examplePaths = (id: string) => {
  const e = EXAMPLES.find((x) => x.id === id)!;
  return { en: `${ROUTES.examples.en}${e.en.slug}/`, pl: `${ROUTES.examples.pl}${e.pl.slug}/` };
};
export const guidePaths = (id: string) => {
  const g = GUIDES.find((x) => x.id === id)!;
  return { en: `${ROUTES.guides.en}${g.en.slug}/`, pl: `${ROUTES.guides.pl}${g.pl.slug}/` };
};

function Head({ lang, trail, h1, lead, children }: { lang: Locale; trail: [string, string][]; h1: string; lead: string; children?: React.ReactNode }) {
  return (
    <header className="wrap pt-6 pb-8">
      <Crumbs lang={lang} trail={trail} />
      <h1 className="h-display title-xl mt-4 max-w-4xl">{h1}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-3">{lead}</p>
      {children}
    </header>
  );
}

export function TemplatesIndex({ lang }: { lang: Locale }) {
  const t = PAGE_COPY[lang].templates;
  const trail: [string, string][] = [[t.name, ROUTES.templates[lang]]];
  return (
    <Page lang={lang} paths={ROUTES.templates}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <Head lang={lang} trail={trail} h1={t.h1} lead={t.lead} />
      <ul className="wrap grid grid-cols-2 gap-x-4 gap-y-10 pb-20 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
        {TEMPLATES.map((info, i) => (
          <li key={info.id}>
            <TemplateCard lang={lang} id={info.id} eager={i < 4} />
            <p className="mt-1 text-sm text-ink-3">{info.blurb[lang]}</p>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function TemplatePage({ lang, id }: { lang: Locale; id: TemplateId }) {
  const t = PAGE_COPY[lang].templates;
  const info = templateInfo(id);
  const paths = templatePaths(id);
  const trail: [string, string][] = [[t.name, ROUTES.templates[lang]], [info.name[lang], paths[lang]]];
  const others = TEMPLATES.filter((x) => x.id !== id && x.safe === info.safe).slice(0, 4);
  return (
    <Page lang={lang} paths={paths}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <Head lang={lang} trail={trail} h1={t.one.replace(':name', info.name[lang])} lead={info.blurb[lang]} />
      <div className="wrap grid items-start gap-10 pb-16 md:grid-cols-[1.2fr_1fr]">
        <img className="shot max-w-xl" src={`/renders/${id}-${lang}.webp`} width={600} height={849} fetchPriority="high" alt={t.alt.replace(':name', info.name[lang])} />
        <div className="prose-cv">
          <a href={`${ROUTES.builder[lang]}?template=${id}`} className="btn btn-hot !min-h-13 !text-base">{t.use}</a>
          <h2 className="h-display title-md">{t.parser}</h2>
          <p>{info.safe ? t.safe : t.styled}</p>
          <h2 className="h-display title-md">{t.best}</h2>
          <p>{info.bestFor[lang]}</p>
          <h2 className="h-display title-md">{t.get}</h2>
          <ul>{t.getList.map((x) => <li key={x}>{x}</li>)}</ul>
          <p><a href={`${ROUTES.guides[lang]}${findGuide(lang, lang === 'pl' ? 'cv-pod-ats' : 'cv-for-ats')![lang].slug}/`}>{t.guide}</a></p>
        </div>
      </div>
      <section className="border-t border-line bg-paper py-14">
        <div className="wrap">
          <h2 className="h-display title-lg">{t.others}</h2>
          <ul className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-4">
            {others.map((x) => <li key={x.id}><TemplateCard lang={lang} id={x.id} /></li>)}
          </ul>
        </div>
      </section>
    </Page>
  );
}

export function ExamplesIndex({ lang }: { lang: Locale }) {
  const t = PAGE_COPY[lang].examples;
  const trail: [string, string][] = [[t.name, ROUTES.examples[lang]]];
  return (
    <Page lang={lang} paths={ROUTES.examples}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <Head lang={lang} trail={trail} h1={t.h1} lead={t.lead} />
      <ul className="wrap grid grid-cols-2 gap-x-4 gap-y-10 pb-20 md:grid-cols-3 md:gap-x-8 lg:grid-cols-4">
        {EXAMPLES.map((example, i) => (
          <li key={example.id}>
            <a href={examplePaths(example.id)[lang]} className="block">
              <img className="shot" src={`/renders/example-${example.id}-${lang}.webp`} width={600} height={849} loading={i < 4 ? 'eager' : 'lazy'} alt={example[lang].title} />
              <span className="mt-3 block font-display text-2xl font-extrabold leading-tight text-ink">{example[lang].job}</span>
            </a>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function ExamplePage({ lang, slug }: { lang: Locale; slug: string }) {
  const t = PAGE_COPY[lang].examples;
  const example = findExample(lang, slug)!;
  const text = example[lang];
  const resume = toResume(text.person, lang);
  const labels = LABELS[lang];
  const paths = examplePaths(example.id);
  const trail: [string, string][] = [[t.name, ROUTES.examples[lang]], [text.job, paths[lang]]];
  const use = `${ROUTES.builder[lang]}?example=${example.id}`;
  const index = EXAMPLES.indexOf(example);
  const others = [1, 2, 3, 4].map((n) => EXAMPLES[(index + n) % EXAMPLES.length]);
  return (
    <Page lang={lang} paths={paths}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <Head lang={lang} trail={trail} h1={text.title} lead={text.intro}>
        <a href={use} className="btn btn-hot mt-6 !min-h-13 !text-base">{t.use}</a>
      </Head>
      <div className="wrap grid items-start gap-10 pb-16 lg:grid-cols-[1.15fr_1fr]">
        <img className="shot" src={`/renders/example-${example.id}-${lang}.webp`} width={600} height={849} fetchPriority="high" alt={t.alt.replace(':job', text.job).replace(':name', text.person.name)} />
        <div className="prose-cv">
          <h2 className="h-display title-md !mt-0">{t.advice.replace(':job', text.job)}</h2>
          <ul>{text.advice.map((a) => <li key={a}>{a}</li>)}</ul>
          <h2 className="h-display title-md">{t.text}</h2>
          <p><strong>{resume.contact.fullName}</strong>, {resume.contact.jobTitle}. {resume.contact.location}</p>
          <h2 className="h-display title-md">{labels.summary}</h2>
          <p>{resume.summary}</p>
          <h2 className="h-display title-md">{labels.experience}</h2>
          {resume.experience.map((e) => (
            <div key={e.id}>
              <p><strong>{e.role}</strong>, {e.company} ({dateRange(e.from, e.to, e.current, labels.present)})</p>
              <ul>{descriptionLines(e.description).map((l) => <li key={l}>{l}</li>)}</ul>
            </div>
          ))}
          <h2 className="h-display title-md">{labels.education}</h2>
          <ul>{resume.education.map((e) => <li key={e.id}>{e.course}, {e.school} ({dateRange(e.from, e.to, false, labels.present)})</li>)}</ul>
          <h2 className="h-display title-md">{labels.skills}</h2>
          <p>{resume.skills.map((s) => s.name).join(', ')}</p>
          <p><a href={`${ROUTES.templates[lang]}${templateSlug(lang, example.template)}/`}>{t.template.replace(':name', templateInfo(example.template).name[lang])}</a></p>
          <p><a href={guidePaths('write')[lang]}>{GUIDES[0][lang].name}</a></p>
        </div>
      </div>
      <section className="border-t border-line bg-paper py-14">
        <div className="wrap">
          <h2 className="h-display title-lg">{t.others}</h2>
          <ul className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-4">
            {others.map((x) => (
              <li key={x.id}>
                <a href={examplePaths(x.id)[lang]} className="block">
                  <img className="shot" src={`/renders/example-${x.id}-${lang}.webp`} width={600} height={849} loading="lazy" alt={x[lang].title} />
                  <span className="mt-2 block font-display text-xl font-extrabold text-ink">{x[lang].job}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Page>
  );
}

export function GuidesIndex({ lang }: { lang: Locale }) {
  const t = PAGE_COPY[lang].guides;
  const trail: [string, string][] = [[t.name, ROUTES.guides[lang]]];
  return (
    <Page lang={lang} paths={ROUTES.guides}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <Head lang={lang} trail={trail} h1={t.h1} lead={t.lead} />
      <ul className="wrap grid gap-5 pb-20 md:grid-cols-2">
        {GUIDES.map((g) => (
          <li key={g.id}>
            <a href={guidePaths(g.id)[lang]} className="card block h-full border-t-4 !border-t-saffron p-6">
              <span className="h-display title-md block">{g[lang].name}</span>
              <span className="mt-2 block text-ink-3">{g[lang].description}</span>
            </a>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function GuidePage({ lang, slug }: { lang: Locale; slug: string }) {
  const t = PAGE_COPY[lang].guides;
  const guide = findGuide(lang, slug)!;
  const g = guide[lang];
  const paths = guidePaths(guide.id);
  const trail: [string, string][] = [[t.name, ROUTES.guides[lang]], [g.name, paths[lang]]];
  return (
    <Page lang={lang} paths={paths}>
      <JsonLd data={breadcrumbs(lang, trail)} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.description, inLanguage: lang, mainEntityOfPage: SITE + paths[lang], author: { '@type': 'Person', name: 'Dawid Olko', url: 'https://dawidolko.pl' } }} />
      <Head lang={lang} trail={trail} h1={g.h1} lead={g.intro} />
      <article className="prose-cv mx-auto max-w-3xl px-4 pb-20 sm:px-7">
        {g.sections.map((s) => (
          <section key={s.h}>
            <h2 className="h-display title-md">{s.h}</h2>
            {s.p?.map((p) => <p key={p}>{p}</p>)}
            {s.list && <ul>{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
            {s.quote && <blockquote lang={guide.id === 'clause' ? 'pl' : undefined} className="card mt-4 select-all whitespace-pre-line border-l-4 !border-l-saffron p-5 leading-relaxed text-ink">{s.quote}</blockquote>}
          </section>
        ))}
        {g.sources && (
          <section>
            <h2 className="h-display title-md">{t.sources}</h2>
            <ul>{g.sources.map(([name, url]) => <li key={url + name}><a href={url} rel="noopener noreferrer">{name}</a></li>)}</ul>
          </section>
        )}
        <p className="!mt-10"><a href={ROUTES.builder[lang]} className="btn btn-hot !no-underline !text-on-saffron">{t.cta}</a></p>
        <h2 className="h-display title-md">{t.more}</h2>
        <ul>
          {GUIDES.filter((x) => x.id !== guide.id).map((x) => <li key={x.id}><a href={guidePaths(x.id)[lang]}>{x[lang].name}</a></li>)}
          <li><a href={ROUTES.examples[lang]}>{PAGE_COPY[lang].examples.h1}</a></li>
          <li><a href={ROUTES.templates[lang]}>{PAGE_COPY[lang].templates.h1}</a></li>
        </ul>
      </article>
    </Page>
  );
}

export { toResume, findExample };
