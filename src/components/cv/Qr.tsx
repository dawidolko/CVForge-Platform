'use client';
/* QR code drawn as one SVG path; the encoder is fetched only when a sheet has a code. */
import { useEffect, useState } from 'react';

export function Qr({ value, label }: { value: string; label: string }) {
  const [path, setPath] = useState<{ d: string; size: number } | null>(null);
  useEffect(() => {
    let alive = true;
    void import('uqr').then(({ encode }) => {
      if (!alive) return;
      const { data, size } = encode(value, { ecc: 'M', border: 0 });
      setPath({ size, d: data.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ''))).join('') });
    }).catch(() => alive && setPath(null));
    return () => { alive = false; };
  }, [value]);
  return (
    <svg className="cv-qr" viewBox={`0 0 ${path?.size ?? 25} ${path?.size ?? 25}`} role="img" aria-label={label} shapeRendering="crispEdges">
      {path && <path d={path.d} fill="currentColor" />}
    </svg>
  );
}
