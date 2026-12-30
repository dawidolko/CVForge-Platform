'use client';
/* Choosing, cropping and adjusting the photo. The picture never leaves the device.
   Tile: One ready look drawn from the same crop, so the looks can be compared before choosing. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Photo } from '@/lib/model';
import { cleanPhoto, drawPhoto, loadImage, PHOTO_RATIO } from '@/lib/files';
import { levels, LOOKS, NEUTRAL, sameTone, type Tone } from '@/lib/photo';
import { infoOf } from '@/lib/templates';
import { Icon } from '../ui/icons';
import { Button, Dialog, Select, Slider } from '../ui/kit';
import { useEditor } from './context';

export function PhotoDialog({ first, onClose }: { first?: File; onClose: () => void }) {
  const { t, doc: { resume, settings }, setResume, toast } = useEditor();
  const [p, setP] = useState<Photo>(resume.photo);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState('');
  const [over, setOver] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const plain = useRef<HTMLCanvasElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const shape = p.shape === 'auto' ? infoOf(settings).photo.shape : p.shape;
  const put = (c: Partial<Photo>) => setP((x) => ({ ...x, ...c }));

  const take = useCallback(async (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError(t('This is not a picture. Choose a JPG, PNG or WebP file.', 'To nie jest zdjęcie. Wybierz plik JPG, PNG lub WebP.'));
    try {
      const original = await cleanPhoto(file);
      setError('');
      setP((x) => ({ ...x, original, zoom: 1, x: 0, y: 0, rotate: 0, ...NEUTRAL, hidden: false }));
    } catch { setError(t('The browser cannot open this picture. Save it as JPG and try again.', 'Przeglądarka nie otworzy tego zdjęcia. Zapisz je jako JPG i spróbuj ponownie.')); }
  }, [t]);
  const started = useRef(false);
  useEffect(() => { if (!started.current) { started.current = true; void take(first); } }, [first, take]);
  useEffect(() => {
    const paste = (e: ClipboardEvent) => { const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/')); if (f) { e.preventDefault(); void take(f); } };
    addEventListener('paste', paste);
    return () => removeEventListener('paste', paste);
  }, [take]);
  useEffect(() => { if (p.original) void loadImage(p.original).then(setImg); }, [p.original]);
  useEffect(() => { if (img && canvas.current) drawPhoto(canvas.current, img, p, 480, PHOTO_RATIO[shape]); if (img && plain.current) drawPhoto(plain.current, img, { ...p, ...NEUTRAL }, 300, PHOTO_RATIO[shape]); }, [img, p, shape]);
  const auto = () => {
    const probe = document.createElement('canvas');
    drawPhoto(probe, img!, { ...p, ...NEUTRAL }, 200, PHOTO_RATIO[shape]);
    put(levels(probe.getContext('2d')!.getImageData(0, 0, probe.width, probe.height).data));
  };

  const drag = (e: React.PointerEvent) => {
    const from = { x: e.clientX, y: e.clientY, px: p.x, py: p.y };
    const size = e.currentTarget.clientWidth;
    const move = (ev: PointerEvent) => put({ x: clamp(from.px + ((ev.clientX - from.x) / size) * 2.4), y: clamp(from.py + ((ev.clientY - from.y) / size) * 2.4) });
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  };
  const save = () => {
    const out = document.createElement('canvas');
    drawPhoto(out, img!, p, 480, PHOTO_RATIO[shape]);
    const src = out.toDataURL('image/jpeg', 0.9);
    setResume((r) => ({ ...r, photo: { ...p, src, hidden: false } }), false);
    toast({ text: t('The photo is on the sheet', 'Zdjęcie jest na kartce') });
    onClose();
  };
  return (
    <Dialog title={t('Photo', 'Zdjęcie')} closeLabel={t('Close', 'Zamknij')} width={p.original ? 860 : 520} onClose={onClose}
      footer={p.original ? <><Button kind="danger" size={40} className="first" onClick={() => { setResume((r) => ({ ...r, photo: { ...r.photo, src: '', original: '' } }), false); onClose(); }}>{t('Remove', 'Usuń zdjęcie')}</Button><Button size={40} icon="upload" onClick={() => input.current?.click()}>{t('Other photo', 'Inne zdjęcie')}</Button><Button size={40} kind="primary" disabled={!img} onClick={save}>{t('Use this photo', 'Wstaw zdjęcie')}</Button></> : undefined}>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { void take(e.target.files?.[0]); e.target.value = ''; }} />
      {error && <p className="callout bad" role="alert">{error}</p>}
      {!p.original ? (
        <button type="button" className={`dropzone ${over ? 'over' : ''}`} onClick={() => input.current?.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files[0]); }}>
          <Icon name="photo" /><b>{t('Choose a photo', 'Wybierz zdjęcie')}</b><span>{t('or drop it here, or paste it from the clipboard', 'albo upuść je tutaj lub wklej ze schowka')}</span>
          <small>{t('It stays on this device. Place and camera data are removed.', 'Zostaje na tym urządzeniu. Dane o miejscu i aparacie są usuwane.')}</small>
        </button>
      ) : (
        <div className="photoedit">
          <div>
            <canvas ref={canvas} className={`crop p-${shape}`} onPointerDown={drag} tabIndex={0} role="img" aria-label={t('Photo crop. Arrow keys move it.', 'Kadr zdjęcia. Strzałki go przesuwają.')}
              onKeyDown={(e) => { const d = { ArrowLeft: [-0.08, 0], ArrowRight: [0.08, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key]; if (d) { e.preventDefault(); put({ x: clamp(p.x + d[0]), y: clamp(p.y + d[1]) }); } }} />
            <p className="note" style={{ textAlign: 'center' }}>{t('Drag the picture to move it', 'Przeciągnij zdjęcie, aby je przesunąć')}</p>
            <div className="before"><canvas ref={plain} className={`p-${shape}`} role="img" aria-label={t('The same crop before the changes', 'Ten sam kadr przed zmianami')} /><p><b>{t('Before', 'Przed')}</b>{sameTone(p, NEUTRAL) ? t('No change of light or colour yet', 'Światło i kolor bez zmian') : t('The large picture shows it after the changes', 'Duże zdjęcie pokazuje efekt po zmianach')}</p></div>
          </div>
          <div className="stack">
            <div className="field">
              <span className="lab" id="tones-l">{t('Ready looks', 'Gotowe warianty')}</span>
              <div className="tones" role="group" aria-labelledby="tones-l">{img && LOOKS.map((l) => <Tile key={l.id} img={img} p={p} tone={l.tone} ratio={PHOTO_RATIO[shape]} label={t(l.en, l.pl)} on={sameTone(p, l.tone)} onPick={() => put(l.tone)} />)}</div>
            </div>
            <div className="btnrow"><Button icon="wand" size={40} disabled={!img} onClick={auto}>{t('Improve the light', 'Popraw światło')}</Button><Button icon="refresh" size={40} onClick={() => put({ rotate: (p.rotate + 90) % 360 })}>{t('Turn by 90°', 'Obróć o 90°')}</Button></div>
            <Select label={t('Shape', 'Kształt')} value={shape} onChange={(s) => put({ shape: s })} options={[{ value: 'circle', label: t('Circle', 'Koło') }, { value: 'rounded', label: t('Rounded corners', 'Zaokrąglone rogi') }, { value: 'square', label: t('Square', 'Kwadrat') }, { value: 'portrait', label: t('Portrait 35:45', 'Portret 35:45') }, { value: 'oval', label: t('Oval', 'Owal') }, { value: 'arch', label: t('Arch', 'Łuk') }]} />
            <Slider label={t('Zoom', 'Powiększenie')} unit="%" min={100} max={300} step={1} value={Math.round(p.zoom * 100)} onChange={(v) => put({ zoom: v / 100 })} />
            <Slider label={t('Brightness', 'Jasność')} unit="%" min={60} max={150} step={1} value={Math.round(p.brightness * 100)} onChange={(v) => put({ brightness: v / 100 })} />
            <Slider label={t('Contrast', 'Kontrast')} unit="%" min={70} max={150} step={1} value={Math.round(p.contrast * 100)} onChange={(v) => put({ contrast: v / 100 })} />
            <Slider label={t('Warmth', 'Ciepło barw')} min={-100} max={100} step={1} value={Math.round(p.warmth * 100)} onChange={(v) => put({ warmth: v / 100 })} />
            <Slider label={t('Colour strength', 'Nasycenie')} unit="%" min={0} max={150} step={1} value={Math.round(p.saturation * 100)} onChange={(v) => put({ saturation: v / 100 })} />
          </div>
        </div>
      )}
    </Dialog>
  );
}
const clamp = (n: number) => Math.min(1, Math.max(-1, n));
function Tile({ img, p, tone, ratio, label, on, onPick }: { img: HTMLImageElement; p: Photo; tone: Tone; ratio: number; label: string; on: boolean; onPick: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { zoom, x, y, rotate } = p;
  useEffect(() => { if (ref.current) drawPhoto(ref.current, img, { zoom, x, y, rotate, ...tone }, 120, ratio); }, [img, zoom, x, y, rotate, tone, ratio]);
  return <button type="button" aria-pressed={on} onClick={onPick}><canvas ref={ref} aria-hidden="true" /><span>{label}</span></button>;
}
