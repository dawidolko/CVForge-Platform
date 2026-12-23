'use client';
/* Crops a chosen picture to a small square JPEG on the device; works with sliders, so a keyboard is enough. */
import { useEffect, useRef, useState } from 'react';
import type { Strings } from '@/content/builder';
import { Dialog } from './ui';

const SIZE = 400;

export function PhotoCrop({ file, s, onDone, onClose, onError }: { file: File; s: Strings; onDone: (dataUrl: string) => void; onClose: () => void; onError: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [x, setX] = useState(50);
  const [y, setY] = useState(40);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => setImage(img);
    img.onerror = onError;
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file, onError]);

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context || !image) return;
    const side = Math.min(image.width, image.height) / zoom;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, SIZE, SIZE);
    context.drawImage(image, ((image.width - side) * x) / 100, ((image.height - side) * y) / 100, side, side, 0, 0, SIZE, SIZE);
  }, [image, zoom, x, y]);

  const slider = (label: string, value: number, set: (n: number) => void, min: number, max: number, step: number) => (
    <label className="label">
      {label}
      <input type="range" className="block h-11 w-full accent-saffron" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );

  return (
    <Dialog title={s.crop} onClose={onClose} closeLabel={s.cancel}>
      <canvas ref={canvas} width={SIZE} height={SIZE} className="mx-auto mb-3 w-56 rounded-sm border border-line" />
      {slider(s.zoomPhoto, zoom, setZoom, 1, 3, 0.05)}
      {slider(s.horizontal, x, setX, 0, 100, 1)}
      {slider(s.vertical, y, setY, 0, 100, 1)}
      <button type="button" className="btn btn-hot mt-2 w-full" disabled={!image} onClick={() => onDone(canvas.current!.toDataURL('image/jpeg', 0.85))}>
        {s.usePhoto}
      </button>
    </Dialog>
  );
}
