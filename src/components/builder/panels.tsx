'use client';
/* Design, job match and robot view panels of the builder. */
import { useState } from 'react';
import type { Locale, Settings } from '@/lib/model';
import { ACCENTS, DENSITIES, emptySkill, FONT_PAIRS } from '@/lib/model';
import { TEMPLATES } from '@/lib/templates';
import { matchAdvert, type Keyword } from '@/lib/match';
import { FAULT_LEVEL, plainText, robotView } from '@/lib/robot';
import { review } from '@/lib/ats';
import { FAULT_TEXT } from '@/content/faults';
import { fill, type StringKey } from '@/content/builder';
import { templateSettings } from '@/content/examples';
import { PhotoCrop } from './PhotoCrop';
import type { EditorProps } from './Editor';
import { Field } from './ui';

function Choice<T extends string | number>({ legend, value, options, onChange }: { legend: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={v === value} className={`btn btn-sm ${v === value ? 'btn-on' : ''}`} onClick={() => onChange(v)}>{text}</button>
        ))}
      </div>
    </fieldset>
  );
}

export function DesignPanel({ doc, change, lang, s, onError }: EditorProps & { onError: (message: string) => void }) {
  const { settings, resume } = doc;
  const set = (patch: Partial<Settings>) => change((d) => ({ ...d, settings: { ...d.settings, ...patch } }), 'fontScale' in patch);
  const [file, setFile] = useState<File | null>(null);
  const setPhoto = (photo: string) => change((d) => ({ ...d, resume: { ...d.resume, photo } }), false);
  return (
    <div className="space-y-5">
      <fieldset id="f-template" tabIndex={-1}>
        <legend className="label">{s.template}</legend>
        <div className="grid grid-cols-3 gap-3">
          {TEMPLATES.map((t) => (
            <button key={t.id} type="button" aria-pressed={settings.template === t.id} className="rounded-sm border-2 border-transparent p-1 text-left aria-pressed:border-saffron aria-pressed:bg-saffron-soft"
              onClick={() => change((d) => ({ ...d, settings: templateSettings(t.id, d.settings) }), false)}>
              <img src={`/renders/${t.id}-${lang}.webp`} alt="" width={600} height={849} loading="lazy" className="block w-full border border-line bg-white" />
              <span className="mt-1 block truncate text-sm font-semibold text-ink">{t.name[lang]}</span>
              <span className={`block text-[11px] ${t.safe ? 'text-verdigris' : 'text-ink-3'}`}>{t.safe ? s.safe : s.styled}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">{s.accent}</legend>
        <div className="flex flex-wrap gap-2">
          {ACCENTS.map((a) => (
            <button key={a.id} type="button" aria-label={a.id} aria-pressed={settings.accent === a.value} onClick={() => set({ accent: a.value })}
              className="size-11 rounded-full border-2 border-paper outline outline-1 outline-line-strong aria-pressed:outline-[3px] aria-pressed:outline-saffron" style={{ background: a.value }} />
          ))}
        </div>
      </fieldset>

      <Choice legend={s.fonts} value={settings.fontPair} options={FONT_PAIRS.map((f) => [f, s[f]])} onChange={(fontPair) => set({ fontPair })} />
      <Choice legend={s.density} value={settings.density} options={DENSITIES.map((d) => [d, s[d]])} onChange={(density) => set({ density })} />
      <Choice legend={s.pages} value={settings.pages} options={[[1, s.onePage], [2, s.twoPages]]} onChange={(pages) => set({ pages: pages as 1 | 2 })} />
      <label className="label">
        {s.textSize}: {Math.round(settings.fontScale * 100)}%
        <input type="range" className="block h-11 w-full accent-saffron" min={0.85} max={1.1} step={0.01} value={settings.fontScale} onChange={(e) => set({ fontScale: Number(e.target.value) })} />
      </label>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input type="checkbox" className="size-5 accent-saffron" checked={settings.showSkillLevels} onChange={(e) => set({ showSkillLevels: e.target.checked })} />
        {s.levels}
      </label>

      <div id="f-photo" tabIndex={-1}>
        <p className="label">{s.photo}</p>
        <p className="mb-2 text-xs text-ink-3">{s.photoNote}</p>
        <div className="flex flex-wrap items-center gap-2">
          {resume.photo && <img src={resume.photo} alt="" width={56} height={56} className="size-14 rounded-sm" />}
          <label className="btn cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-saffron">
            {s.photoAdd}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { setFile(e.target.files?.[0] ?? null); e.target.value = ''; }} />
          </label>
          {resume.photo && <button type="button" className="btn" onClick={() => setPhoto('')}>{s.photoRemove}</button>}
        </div>
        {file && <PhotoCrop file={file} s={s} onClose={() => setFile(null)} onError={() => { setFile(null); onError(s.photoFail); }} onDone={(url) => { setPhoto(url); setFile(null); }} />}
      </div>
    </div>
  );
}

export function MatchPanel({ doc, change, s }: EditorProps) {
  const ready = doc.advert.trim().length > 60;
  const result = ready ? matchAdvert(doc.resume, doc.advert) : null;
  const where = (k: Keyword) => k.where.map((w) => s[`w_${w}` as StringKey]).join(', ');
  return (
    <div className="space-y-4">
      <div>
        <Field id="f-advert" area rows={8} label={s.advert} value={doc.advert} onChange={(advert) => change((d) => ({ ...d, advert }))} />
        <p className="mt-1 text-xs text-ink-3">{s.advertHint}</p>
      </div>
      {!result ? (
        <p className="text-sm text-ink-3">{s.needAdvert}</p>
      ) : (
        <>
          <div role="status">
            <p className="font-semibold text-ink">{fill(s.matched, { n: result.score })}</p>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-saffron" style={{ width: `${result.score}%` }} /></div>
          </div>
          <div>
            <h3 className="h-display mb-2 text-2xl">{s.missing} ({result.missing.length})</h3>
            <p className="mb-2 text-xs text-ink-3">{s.onlyTrue}</p>
            <ul className="space-y-1">
              {result.missing.map((k) => (
                <li key={k.word} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-1">
                  <span className="border-b-2 border-proof font-mono text-sm">{k.word}</span>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-ink-3">{fill(s.addTo, { where: s[`w_${k.suggest}` as StringKey] })}</span>
                    <button type="button" className="btn btn-sm" aria-label={`${s.addSkillWord}: ${k.word}`}
                      onClick={() => change((d) => ({ ...d, resume: { ...d.resume, skills: [...d.resume.skills.filter((x) => x.name.trim()), { ...emptySkill(), name: k.word }] } }), false)}>
                      {s.addSkillWord}
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="h-display mb-2 text-2xl">{s.found} ({result.found.length})</h3>
            <ul className="space-y-1">
              {result.found.map((k) => (
                <li key={k.word} className="flex justify-between gap-3 border-b border-line py-1 text-sm">
                  <span className="font-mono">{k.word}</span>
                  <span className="text-right text-xs text-verdigris">{where(k)}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

export function RobotPanel({ doc, lang, s, onJump, onCopy }: Omit<EditorProps, 'change'> & { onJump: (field: string) => void; onCopy: (text: string) => void }) {
  const lines = robotView(doc.resume, doc.settings, lang);
  const report = review(doc.resume, doc.settings, lang);
  const count = lines.reduce((n, l) => n + l.faults.length, 0);
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-end gap-4">
        <p className="font-display text-6xl font-black leading-none text-ink tabular-nums">{report.score}<span className="text-2xl">/100</span></p>
        <p className="pb-1 text-sm"><span className="block font-semibold text-ink">{s.score}</span>{count ? fill(s.faults, { n: count }) : s.noFaults}</p>
      </div>
      <details className="card">
        <summary className="min-h-11 cursor-pointer px-3 py-2.5 text-sm font-semibold">{s.rules}</summary>
        <ul className="border-t border-line">
          {report.checks.map((c) => (
            <li key={c.id} className="flex items-center gap-3 border-b border-line px-3 py-1.5 text-sm">
              <span className={`w-28 shrink-0 text-xs font-semibold ${c.status === 'pass' ? 'text-verdigris' : c.status === 'warn' ? 'text-saffron' : 'text-proof'}`}>{s[c.status]}</span>
              <span className="min-w-0 flex-1">{fill(s[`c_${c.id}` as StringKey], c.values)}</span>
              {c.status !== 'pass' && <button type="button" className="btn btn-sm" onClick={() => onJump(c.field)}>{s.fix}</button>}
            </li>
          ))}
        </ul>
      </details>
      <div className="rounded-sm bg-[#0d0a08] p-3 font-mono text-[13px] leading-relaxed text-[#f3e6da] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="max-w-sm text-xs text-[#ffc79a]">{s.robotIntro}</p>
          <button type="button" className="btn btn-sm !border-[#8b7565] !bg-transparent !text-[#fbf5ee]" onClick={() => onCopy(plainText(doc.resume, doc.settings, lang))}>{s.copy}</button>
        </div>
        {!lines.some((l) => l.text) && <p>{s.empty}</p>}
        {lines.map((line, i) => (
          <div key={i} className={line.faults.length ? 'my-1 border-l-2 border-[#ff8b80] pl-2' : 'pl-2.5'}>
            {line.text && (
              <button type="button" onClick={() => onJump(line.field)} className={`block w-full break-words text-left hover:bg-white/10 pointer-coarse:py-1 ${line.kind === 'heading' ? 'mt-3 font-semibold text-[#ffb347]' : ''}`}>
                {line.kind === 'bullet' ? '- ' : ''}{line.text}
              </button>
            )}
            {line.faults.map((fault) => (
              <button key={fault} type="button" onClick={() => onJump(line.field)} className={`block min-h-8 text-left underline underline-offset-4 pointer-coarse:min-h-11 ${FAULT_LEVEL[fault] === 'error' ? 'text-[#ff8b80]' : 'text-[#ffc79a]'}`}>
                ^ {FAULT_TEXT[lang][fault]}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export type { Locale };
