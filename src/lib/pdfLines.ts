/* Turns positioned PDF text fragments into lines in reading order, keeping two columns apart.
   gap: Runs that touch belong to one word: files with several fonts split words at accented letters.
   rightText: Dates aligned to the right edge are not a second column. */
export type Fragment = { str: string; x: number; y: number; width: number };

function lines(items: Fragment[]): string[] {
  const rows: { y: number; parts: Fragment[] }[] = [];
  for (const item of items) {
    const row = rows.find((r) => Math.abs(r.y - item.y) <= 2);
    if (row) row.parts.push(item);
    else rows.push({ y: item.y, parts: [item] });
  }
  return rows
    .sort((a, b) => b.y - a.y)
    .map((r) => r.parts.sort((a, b) => a.x - b.x).reduce((text, p, i, all) => {
      const gap = i ? p.x - all[i - 1].x - all[i - 1].width : 0;
      return text + (i && gap > 1.2 ? ' ' : '') + p.str;
    }, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function gutter(items: Fragment[], pageWidth: number): number | null {
  let best: { at: number; crossing: number } | null = null;
  for (let at = pageWidth * 0.25; at <= pageWidth * 0.75; at += 3) {
    let left = 0, right = 0, crossing = 0;
    for (const item of items) {
      if (item.x + item.width <= at) left++;
      else if (item.x >= at) right++;
      else crossing++;
    }
    if (left < 6 || right < 6 || crossing > items.length * 0.04) continue;
    if (!best || crossing < best.crossing) best = { at, crossing };
  }
  return best?.at ?? null;
}

export function pdfLines(fragments: Fragment[], pageWidth: number): string[] {
  const items = fragments.filter((f) => f.str.trim());
  const at = gutter(items, pageWidth);
  if (at === null) return lines(items);
  const left = items.filter((i) => i.x + i.width <= at);
  const right = items.filter((i) => i.x >= at);
  const across = items.filter((i) => i.x < at && i.x + i.width > at);
  const rightText = right.filter((i) => !/^[\d\s./–—-]+\S{0,8}$/.test(i.str));
  if (rightText.length < 6) return lines(items);
  const middle = items.reduce((sum, i) => sum + i.y, 0) / items.length;
  return [
    ...lines(across.filter((i) => i.y > middle)),
    ...lines(left),
    ...lines(right),
    ...lines(across.filter((i) => i.y <= middle)),
  ];
}
