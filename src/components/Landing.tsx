/* The landing page: the forge hero, the real templates, the robot view, tools, examples, guides and FAQ. */
import type { Locale } from '@/lib/model';
import { ROUTES, SITE, templateSlug } from '@/lib/routes';
import { TEMPLATES } from '@/lib/templates';
import { robotView, FAULT_LEVEL } from '@/lib/robot';
import { EXAMPLES, findExample, templateSettings } from '@/content/examples';
import { toResume } from '@/content/person';
import { GUIDES } from '@/content/guides';
import { SITE_COPY } from '@/content/site';
import { FAULT_TEXT } from '@/content/faults';
import { Page, JsonLd } from './Page';
import { Forge } from './Forge';

const SPARKS = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  animationDuration: `${3.4 + ((i * 7) % 10) / 2.4}s`,
  animationDelay: `${((i * 13) % 50) / 10}s`,
  '--dx': `${((i * 29) % 90) - 45}px`,
}));

export function TemplateCard({ lang, id, eager }: { lang: Locale; id: (typeof TEMPLATES)[number]['id']; eager?: boolean }) {
  const info = TEMPLATES.find((x) => x.id === id)!;
  const copy = SITE_COPY[lang].rack;
  return (
    <a href={`${ROUTES.templates[lang]}${templateSlug(lang, id)}/`} className="group block">
      <img className="shot" src={`/renders/${id}-${lang}.webp`} alt={`${lang === 'pl' ? 'Szablon CV' : 'CV template'} ${info.name[lang]}`} width={600} height={849} loading={eager ? 'eager' : 'lazy'} />
      <span className="mt-3 block">
        <span className="font-display text-2xl font-extrabold text-ink">{info.name[lang]}</span>
        <span className={`block text-xs font-semibold ${info.safe ? 'text-verdigris' : 'text-ink-3'}`}>{info.safe ? copy.safe : copy.styled}</span>
      </span>
    </a>
  );
}

function RobotDemo({ lang }: { lang: Locale }) {
  const slug = lang === 'pl' ? 'sprzedawca' : 'sales-assistant';
  const resume = toResume(findExample(lang, slug)![lang].person, lang);
  resume.contact.phone = '';
  resume.experience[0].from = '';
  resume.experience[0].description = (lang === 'pl' ? 'Odpowiedzialność za kasę\n' : 'Responsible for the till\n') + resume.experience[0].description.split('\n')[0];
  const lines = robotView(resume, templateSettings('classic'), lang).filter((l) => l.kind !== 'note').slice(0, 14);
  return (
    <figure className="rounded-sm bg-[#0d0a08] p-4 font-mono text-[12px] leading-relaxed text-[#f3e6da] shadow-2xl sm:p-6 sm:text-[13px]">
      <figcaption className="mb-3 font-semibold text-glow">{SITE_COPY[lang].robot.caption}</figcaption>
      {lines.map((line, i) => (
        <div key={i} className={line.faults.length ? 'my-1 border-l-2 border-[#ff8b80] pl-2' : 'pl-[10px]'}>
          <p className={`break-words ${line.kind === 'heading' ? 'mt-2 font-semibold' : ''}`}>{line.kind === 'bullet' ? '- ' : ''}{line.text}</p>
          {line.faults.map((fault) => (
            <p key={fault} className={FAULT_LEVEL[fault] === 'error' ? 'text-[#ff8b80]' : 'text-glow'}>^ {FAULT_TEXT[lang][fault]}</p>
          ))}
        </div>
      ))}
    </figure>
  );
}

export function Landing({ lang }: { lang: Locale }) {
  const t = SITE_COPY[lang];
  return (
    <Page lang={lang} paths={ROUTES.home}>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'CVForge', url: SITE + ROUTES.home[lang], applicationCategory: 'BusinessApplication', operatingSystem: 'Any', inLanguage: lang, description: t.meta.description, offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' }, author: { '@type': 'Person', name: 'Dawid Olko', url: 'https://dawidolko.pl' } }} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.faq.items.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) }} />

      <section className="forge on-soot">
        <div className="forge-sparks" aria-hidden="true">
          {SPARKS.map((style, i) => <i key={i} style={style as React.CSSProperties} />)}
        </div>
        <div className="forge-hero wrap relative grid items-center gap-8 py-10 sm:py-14 lg:grid-cols-[1fr_1fr] lg:gap-14">
          <div>
            <h1 className="h-display text-[clamp(3rem,8.4vw,6.4rem)] !text-[#fbf5ee]">
              {t.hero.h1.map((word, i) => (
                <span key={i}><span className="forge-word" style={{ animationDelay: `${i * 90}ms` }}>{word}</span> </span>
              ))}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#e4d8cb]">{t.hero.lead}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={ROUTES.builder[lang]} className="btn !min-h-13 !border-ember !bg-ember !px-7 !text-base !text-[#170d06]">{t.hero.cta}</a>
              <a href="#templates" className="btn !min-h-13 !border-[#8b7565] !bg-transparent !px-6 !text-base !text-[#fbf5ee]">{t.hero.second}</a>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {t.hero.facts.map((fact) => <li key={fact}>{fact}</li>)}
            </ul>
          </div>
          <Forge lang={lang} />
        </div>
      </section>

      <section id="templates" className="scroll-mt-16 py-16 sm:py-24">
        <div className="wrap">
          <h2 className="h-display title-lg">{t.rack.h}</h2>
          <p className="mt-3 max-w-2xl text-lg text-ink-3">{t.rack.lead}</p>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-5">
            {TEMPLATES.map((info) => <li key={info.id}><TemplateCard lang={lang} id={info.id} /></li>)}
          </ul>
          <a href={ROUTES.templates[lang]} className="btn mt-10">{t.rack.all}</a>
        </div>
      </section>

      <section className="on-soot forge py-16 sm:py-24">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="h-display title-lg !text-[#fbf5ee]">{t.robot.h}</h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#e4d8cb]">{t.robot.lead}</p>
            <a href={ROUTES.builder[lang]} className="btn mt-7 !border-ember !bg-ember !text-[#170d06]">{t.robot.cta}</a>
          </div>
          <RobotDemo lang={lang} />
        </div>
      </section>

      <section className="wrap py-16 sm:py-24">
        <h2 className="h-display title-lg">{t.tools.h}</h2>
        <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
          {t.tools.items.map(([name, body], i) => (
            <li key={name} className="flex gap-4 border-t-2 border-ink py-6">
              {/* Proof-reader marks in the margin. */}
              <svg viewBox="0 0 40 40" className="mt-1 size-9 shrink-0 text-proof" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d={['M6 32 20 10l14 22', 'M6 20h28M20 6v28', 'M8 12h24M8 20h24M8 28h14', 'M10 8c22 2 22 24 2 24m0 0 6-6m-6 6 6 5', 'M6 22l9 10L35 8', 'M8 20c6-14 18-14 24 0-6 14-18 14-24 0Z'][i]} />
              </svg>
              <div>
                <h3 className="font-display text-2xl font-extrabold text-ink">{name}</h3>
                <p className="mt-2 leading-relaxed text-ink-3">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-y border-line bg-paper py-16 sm:py-20">
        <div className="wrap">
          <h2 className="h-display title-lg">{t.jobs.h}</h2>
          <p className="mt-3 max-w-2xl text-lg text-ink-3">{t.jobs.lead}</p>
          <ul className="mt-8 flex flex-wrap gap-x-7 gap-y-1">
            {EXAMPLES.map((example) => (
              <li key={example.id}>
                <a href={`${ROUTES.examples[lang]}${example[lang].slug}/`} className="inline-flex min-h-12 items-center font-display text-[clamp(1.7rem,3.6vw,2.8rem)] font-extrabold text-ink underline decoration-line decoration-2 underline-offset-8 hover:text-saffron hover:decoration-saffron">
                  {example[lang].job}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap grid gap-12 py-16 sm:py-24 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="h-display title-lg">{t.guidesH}</h2>
          <ul className="mt-6">
            {GUIDES.map((guide) => (
              <li key={guide.id} className="border-b border-line">
                <a href={`${ROUTES.guides[lang]}${guide[lang].slug}/`} className="block py-4">
                  <span className="font-display text-2xl font-extrabold text-ink">{guide[lang].name}</span>
                  <span className="mt-1 block text-sm text-ink-3">{guide[lang].description}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="h-display title-lg">{t.faq.h}</h2>
          <div className="mt-6">
            {t.faq.items.map(([q, a]) => (
              <details key={q} className="border-b border-line">
                <summary className="min-h-12 cursor-pointer py-4 text-lg font-semibold text-ink">{q}</summary>
                <p className="pb-5 leading-relaxed text-ink-3">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="forge on-soot py-20 text-center">
        <div className="wrap">
          <h2 className="h-display title-xl !text-[#fbf5ee]">{t.closing.h}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-[#e4d8cb]">{t.closing.lead}</p>
          <a href={ROUTES.builder[lang]} className="btn mt-7 !min-h-13 !border-ember !bg-ember !px-8 !text-base !text-[#170d06]">{t.open}</a>
        </div>
      </section>
    </Page>
  );
}
