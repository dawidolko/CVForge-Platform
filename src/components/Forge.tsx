'use client';
/* The hero scene: a real sheet that fills itself, changes template, is scanned, and is scored by the real ATS rules. */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale, Resume, TemplateId } from '@/lib/model';
import { review } from '@/lib/ats';
import { robotView } from '@/lib/robot';
import { templateInfo } from '@/lib/templates';
import { findExample, templateSettings } from '@/content/examples';
import { toResume } from '@/content/person';
import { SITE_COPY } from '@/content/site';
import { Sheet } from './cv/Sheet';
import { PAGE_HEIGHT, PAGE_WIDTH } from './cv/Paper';

const TEMPLATE_CYCLE: TemplateId[] = ['classic', 'sidebar', 'foundry', 'modern', 'ledger', 'gazette'];
const FILL = 4;

function stage(full: Resume, step: number): Resume {
  return {
    ...full,
    summary: step >= 1 ? full.summary : '',
    experience: full.experience.slice(0, step >= 3 ? 2 : step >= 2 ? 1 : 0),
    skills: step >= 3 ? full.skills : [],
    education: step >= 4 ? full.education : [],
    languages: step >= 4 ? full.languages : [],
    clause: '',
  };
}

function Scaled({ children, width }: { children: React.ReactNode; width: number }) {
  return (
    <div style={{ width, height: (width * PAGE_HEIGHT) / PAGE_WIDTH, overflow: 'hidden' }}>
      <div className="sheet" style={{ transform: `scale(${width / PAGE_WIDTH})` }}>{children}</div>
    </div>
  );
}

export function Forge({ lang }: { lang: Locale }) {
  const t = SITE_COPY[lang].hero;
  const full = useMemo(() => toResume(findExample(lang, lang === 'pl' ? 'programista' : 'software-developer')![lang].person, lang), [lang]);
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(360);
  const [tick, setTick] = useState(FILL);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const size = () => setWidth(Math.min(420, Math.round(element.clientWidth * 0.74)));
    size();
    const observer = new ResizeObserver(size);
    observer.observe(element);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible: IntersectionObserver | undefined;
    if (!still) {
      setTick(0);
      visible = new IntersectionObserver(([entry]) => setRunning(entry.isIntersecting));
      visible.observe(element);
    }
    return () => {
      observer.disconnect();
      visible?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!running || paused) return;
    const timer = setTimeout(() => setTick((v) => v + 1), tick < FILL ? 1100 : 3200);
    return () => clearTimeout(timer);
  }, [running, paused, tick]);

  // Fill once, then keep changing templates.
  const step = Math.min(tick, FILL);
  const template = TEMPLATE_CYCLE[Math.max(0, tick - FILL) % TEMPLATE_CYCLE.length];
  const resume = stage(full, step);
  const settings = templateSettings(template);
  const score = review(resume, settings, lang).score;
  const lines = robotView(resume, settings, lang).filter((l) => l.text);

  function tilt(event: React.PointerEvent) {
    if (event.pointerType !== 'mouse' || paused) return;
    const r = event.currentTarget.getBoundingClientRect();
    const element = event.currentTarget as HTMLElement;
    element.style.setProperty('--ry', `${((event.clientX - r.left) / r.width - 0.5) * 22 - 4}deg`);
    element.style.setProperty('--rx', `${(0.5 - (event.clientY - r.top) / r.height) * 12}deg`);
  }

  return (
    <div ref={box} className={`min-w-0 ${paused ? 'forge-still' : ''}`}>
      <div className="scene relative flex justify-center pt-4 pb-10" onPointerMove={tilt} role="img" aria-label={t.scene}>
        <div className="scene-stack" aria-hidden="true" style={{ width }}>
          <div className="scene-back scene-back-2">
            <Scaled width={width}><Sheet resume={full} settings={templateSettings('monogram')} lang={lang} /></Scaled>
          </div>
          <div className="scene-back scene-back-1">
            <Scaled width={width}><Sheet resume={full} settings={templateSettings('timeline')} lang={lang} /></Scaled>
          </div>
          <div className="scene-front">
            <Scaled width={width}><Sheet key={template} resume={resume} settings={settings} lang={lang} /></Scaled>
            <span className="scan" />
          </div>
          <div className="absolute -right-[12%] top-[52%] w-[66%] rounded-sm border border-ember/50 bg-[#0d0a08] p-3 font-mono text-[10px] leading-relaxed text-[#ffd9b8] shadow-2xl sm:text-[11px]" style={{ transform: 'translateZ(90px)' }}>
            <p className="mb-1 font-semibold text-glow">{t.reads}</p>
            <div className="h-24 overflow-hidden sm:h-28">
              {lines.slice(Math.max(0, lines.length - 6)).map((line, i) => (
                <p key={`${tick}-${i}`} className="truncate">{line.text}</p>
              ))}
            </div>
          </div>
          <div className="absolute -left-[13%] -top-[5%] rounded-sm sm:top-[9%] bg-[#fbf5ee] px-3 py-2 text-[#141110] shadow-2xl" style={{ transform: 'translateZ(120px)' }}>
            <p className="font-display text-5xl font-black leading-none tabular-nums">{score}<span className="text-xl">/100</span></p>
            <p className="text-[11px] font-semibold">{t.score}</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center gap-3 text-sm">
        <span className="font-semibold text-[#fbf5ee]">{templateInfo(template).name[lang]}</span>
        <button type="button" className="min-h-11 px-2 text-ash underline underline-offset-4 motion-reduce:hidden" onClick={() => setPaused((v) => !v)}>
          {paused ? t.play : t.pause}
        </button>
      </div>
    </div>
  );
}
