/* Turns positioned PDF text fragments into lines in reading order, keeping two columns apart.
   gap: Runs that touch belong to one word: files with several fonts split words at accented letters.
   gutter: Dates aligned to the right edge are not a second column. Of the places that cut the fewest texts the one right
   before the most line beginnings is taken.
   below: A header set across both columns hides the gutter, so it is looked for again under each of the upper rows.
   joined: A line goes on below when the first word of the next one would not have fitted in the column and the two stand as
   close as lines of one text do (`tight`). Only told when the file names sizes and fonts. An address broken in two is put
   together without a space.
   nameFirst: The largest line near the top is the name; in a page with a side column it can come after that column.
   CELLS: Three or more texts far apart in one row are separate items, such as tags or contact data. */
export type Fragment = { str: string; x: number; y: number; width: number; size?: number; font?: string };
type Row = { text: string; y: number; x: number; end: number; size: number; first: string; last: string };

const CELLS = 1.1;
const isDate = (s: string) => /^[\d\s./–—-]+\S{0,8}$/.test(s);

function rowsOf(items: Fragment[]): Row[] {
  const rows: { y: number; parts: Fragment[] }[] = [];
  for (const item of items) {
    const row = rows.find((r) => Math.abs(r.y - item.y) <= 2);
    if (row) row.parts.push(item);
    else rows.push({ y: item.y, parts: [item] });
  }
  return rows
    .sort((a, b) => b.y - a.y)
    .map((r) => {
      const parts = r.parts.sort((a, b) => a.x - b.x);
      const gaps = parts.map((p, i) => (i ? p.x - parts[i - 1].x - parts[i - 1].width : 0));
      const wide = parts.map((p, i) => Boolean(p.size) && gaps[i] > p.size! * CELLS);
      const cells = wide.filter(Boolean).length > 1;
      const text = parts.reduce((all, p, i) => all + (i && gaps[i] > 1.2 ? (cells && wide[i] ? ' | ' : ' ') : '') + p.str, '').replace(/\s+/g, ' ').trim();
      const end = parts.at(-1)!;
      return { text, y: r.y, x: parts[0].x, end: end.x + end.width, size: Math.max(...parts.map((p) => p.size ?? 0)), first: parts[0].font ?? '', last: end.font ?? '' };
    })
    .filter((r) => r.text);
}

function joined(rows: Row[]): Row[] {
  const edge = Math.max(...rows.map((r) => r.end));
  const pitch = (a: Row, b: Row) => (a.y - b.y) / b.size;
  const pitches = rows.flatMap((r, i) => (i && r.size && rows[i - 1].last === r.first && Math.abs(rows[i - 1].size - r.size) < 0.2 && pitch(rows[i - 1], r) > 1 ? [pitch(rows[i - 1], r)] : []));
  const tight = Math.min(...pitches) + 0.1;
  return rows.reduce<Row[]>((all, row) => {
    const above = all.at(-1);
    if (!above?.size || !above.last || above.last !== row.first || Math.abs(above.size - row.size) > 0.2 || Math.abs(above.x - row.x) > above.size * 1.6) return [...all, row];
    const url = /(?:^| )[\w-]+\.[^\s@]*[/-]$/.test(above.text) && pitch(above, row) < 1.8;
    if ((pitch(above, row) > tight && !url) || row.x < above.x - 2 || /^(?:[-•*·▪◦]\s|\S*(?:@|\w\.\w+\/))/.test(row.text)) return [...all, row];
    const address = url && /^[\w%/.-]+$/.test(row.text);
    const word = row.text.split(' ')[0].length * ((row.end - row.x) / row.text.length);
    const lineEnd = above.end + word + above.size * 0.2 > edge;
    if ((!lineEnd && !address) || (/@/.test(above.text) && !above.text.includes(' '))) return [...all, row];
    return [...all.slice(0, -1), { ...above, text: above.text + (address ? '' : ' ') + row.text, end: row.end, y: row.y, last: row.last }];
  }, []);
}

const lines = (items: Fragment[]) => joined(rowsOf(items));

function gutter(items: Fragment[], pageWidth: number, across = 0.04): number | null {
  let best: { at: number; crossing: number; opens: number } | null = null;
  for (let at = pageWidth * 0.25; at <= pageWidth * 0.75; at += 3) {
    let left = 0, right = 0, crossing = 0;
    for (const item of items) {
      if (item.x + item.width <= at) left++;
      else if (item.x >= at) right++;
      else crossing++;
    }
    if (left < 6 || right < 6 || crossing > items.length * across) continue;
    const opens = items.filter((i) => i.x >= at && i.x < at + pageWidth * 0.03 && !isDate(i.str) && i.str.length > 3).length;
    if (!best || crossing < best.crossing || (crossing === best.crossing && opens > best.opens)) best = { at, crossing, opens };
  }
  return best && items.filter((i) => i.x >= best.at && !isDate(i.str)).length >= 6 ? best.at : null;
}

function nameFirst(rows: Row[]): Row[] {
  if (rows.length < 4 || !rows[0].size) return rows;
  const ys = rows.map((r) => r.y);
  const middle = (Math.max(...ys) + Math.min(...ys)) / 2;
  const sizes = rows.map((r) => r.size).sort((a, b) => a - b);
  const name = rows.filter((r) => r.y > middle && /\p{L}{2}/u.test(r.text)).sort((a, b) => b.size - a.size)[0];
  if (!name || name.size < sizes[Math.floor(sizes.length / 2)] * 1.3 || name === rows[0]) return rows;
  const centre = (r: Row) => (r.x + r.end) / 2;
  const title = rows.filter((r) => r.y < name.y && name.y - r.y < name.size * 2.4 && (Math.abs(r.x - name.x) < 4 || Math.abs(centre(r) - centre(name)) < 4)).sort((a, b) => b.y - a.y)[0];
  return [name, ...(title ? [title] : []), ...rows.filter((r) => r !== name && r !== title)];
}

export function pdfLines(fragments: Fragment[], pageWidth: number): string[] {
  const items = fragments.filter((f) => f.str.trim());
  const text = (rows: Row[]) => nameFirst(rows).map((r) => r.text);
  let above: Fragment[] = [];
  let body = items;
  let at = gutter(items, pageWidth);
  if (at === null) {
    const ys = [...new Set(items.map((i) => i.y))].sort((a, b) => b - a);
    for (const y of ys.slice(0, Math.ceil(ys.length * 0.35))) {
      const rest = items.filter((i) => i.y < y - 2);
      at = gutter(rest, pageWidth, 0.02);
      if (at !== null) { above = items.filter((i) => i.y >= y - 2); body = rest; break; }
    }
  }
  if (at === null) return text(lines(items));
  const cut = at;
  const left = body.filter((i) => i.x + i.width <= cut);
  const right = body.filter((i) => i.x >= cut);
  const across = body.filter((i) => i.x < cut && i.x + i.width > cut);
  const middle = body.reduce((sum, i) => sum + i.y, 0) / body.length;
  return text([
    ...lines(above),
    ...lines(across.filter((i) => i.y > middle)),
    ...lines(left),
    ...lines(right),
    ...lines(across.filter((i) => i.y <= middle)),
  ]);
}
