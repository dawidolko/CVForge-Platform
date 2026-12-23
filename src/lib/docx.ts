/* The CV or the letter as a Word document: one column that a parser reads in order, with the colour, type size, links and photo of the sheet. */
import { strToU8, zipSync } from 'fflate';
import type { Resume, Settings } from './model';
import { FONTS } from './model';
import type { Line } from './text';

export type DocxLook = { settings: Settings; photo?: Resume['photo'] };

const escape = (text: string) =>
  text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const run = (text: string, props = '') => (text ? `<w:r>${props && `<w:rPr>${props}</w:rPr>`}<w:t xml:space="preserve">${escape(text)}</w:t></w:r>` : '');

/** Runs of a text with the light markup of the editor; addresses are collected for the relationships part. */
export function runs(text: string, links: string[], props = ''): string {
  return text.split(/(\[[^\]\n]+\]\((?:https?:|mailto:|tel:)[^)\s]+\)|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/).map((part) => {
    const link = part.match(/^\[([^\]\n]+)\]\(((?:https?:|mailto:|tel:)[^)\s]+)\)$/);
    if (link) {
      links.push(link[2]);
      return `<w:hyperlink r:id="rIdL${links.length}" w:history="1">${run(link[1], props)}</w:hyperlink>`;
    }
    if (/^\*\*[^*]+\*\*$/.test(part)) return run(part.slice(2, -2), `<w:b/>${props}`);
    if (/^\*[^*]+\*$/.test(part)) return run(part.slice(1, -1), `<w:i/>${props}`);
    return run(part, props);
  }).join('');
}

const STYLE = { name: 'Title', title: 'Subtitle', contact: 'Contact', heading: 'Heading1', role: 'Heading2', bullet: 'ListBullet', line: 'BodyText', para: 'Letter', small: 'Clause' } as const;
export function documentXml(lines: Line[], links: string[] = [], page = { w: 11906, h: 16838, margin: 850 }, picture = ''): string {
  const body = lines.filter((line) => line.text).map((line, i) => {
    const style = STYLE[line.kind];
    const date = line.date ? `<w:r><w:tab/></w:r>${run(line.date, '<w:rStyle w:val="Dates"/>')}` : '';
    const keep = line.kind === 'role' ? `<w:tabs><w:tab w:val="right" w:pos="${page.w - 2 * page.margin}"/></w:tabs>` : '';
    return `<w:p><w:pPr><w:pStyle w:val="${style}"/>${keep}</w:pPr>${i === 0 ? picture : ''}${runs(line.rich ?? line.text, links)}${date}</w:p>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>${body}<w:sectPr><w:pgSz w:w="${page.w}" w:h="${page.h}"/><w:pgMar w:top="${page.margin}" w:right="${page.margin}" w:bottom="${page.margin}" w:left="${page.margin}" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}

/** The photo in the top right corner, with the text running beside it. */
function anchored(ratio: number, circle: boolean): string {
  const cx = Math.round(28 * 36000);
  const cy = Math.round(cx * ratio);
  return `<w:r><w:drawing><wp:anchor distT="0" distB="72000" distL="144000" distR="0" simplePos="0" relativeHeight="2" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="0"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="margin"><wp:align>right</wp:align></wp:positionH><wp:positionV relativeFrom="margin"><wp:align>top</wp:align></wp:positionV><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapSquare wrapText="left"/><wp:docPr id="1" name="Photo"/><wp:cNvGraphicFramePr/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="photo.jpg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdPhoto"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="${circle ? 'ellipse' : 'rect'}"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>`;
}
/** Width and height of a JPEG from its frame header. */
export function jpegSize(data: Uint8Array): [number, number] {
  for (let i = 2; i < data.length - 9;) {
    if (data[i] !== 0xff) { i++; continue; }
    const marker = data[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return [(data[i + 7] << 8) | data[i + 8], (data[i + 5] << 8) | data[i + 6]];
    i += 2 + ((data[i + 2] << 8) | data[i + 3]);
  }
  return [1, 1];
}

const paragraph = (id: string, name: string, size: number, run = '', ppr = '') =>
  `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:pPr>${ppr}</w:pPr><w:rPr>${run}<w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr></w:style>`;

export function buildDocx(lines: Line[], look?: DocxLook, photo?: Uint8Array): Uint8Array {
  const s = look?.settings;
  const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  // The open fonts of the sheet are rarely installed, so Word gets the usual font of the same family.
  const font = (id?: Settings['font']) => (id && FONTS[id][1] === 'serif' ? 'Georgia' : 'Calibri');
  const face = (name: string) => `<w:rFonts w:ascii="${name}" w:hAnsi="${name}" w:cs="${name}"/>`;
  const colour = (hex: string) => `<w:color w:val="${hex.slice(1).toUpperCase()}"/>`;
  const accent = s?.mark || s?.accent || '#1b1f26';
  const text = s?.text ?? '#1b1f26';
  const size = Math.round((s?.size ?? 10.5) * 2) + (font(s?.font) === 'Calibri' ? 1 : 0);
  const page = { ...(s?.format === 'letter' ? { w: 12240, h: 15840 } : { w: 11906, h: 16838 }), margin: Math.round((s?.margin ?? 15) * 56.7) };
  const links: string[] = [];
  const [w, h] = photo ? jpegSize(photo) : [1, 1];
  const document = documentXml(lines, links, page, photo ? anchored(h / w, look?.photo?.shape === 'circle') : '');
  const files: Record<string, string> = {
    '[Content_Types].xml': `${head}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>`,
    '_rels/.rels': `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="word/document.xml"/></Relationships>`,
    'word/_rels/document.xml.rels': `${head}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${rel}/numbering" Target="numbering.xml"/>${photo ? `<Relationship Id="rIdPhoto" Type="${rel}/image" Target="media/photo.jpg"/>` : ''}${links.map((l, i) => `<Relationship Id="rIdL${i + 1}" Type="${rel}/hyperlink" Target="${escape(l)}" TargetMode="External"/>`).join('')}</Relationships>`,
    'word/document.xml': document,
    'word/styles.xml': `${head}<w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr>${face(font(s?.font))}${colour(text)}<w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="50" w:line="${Math.round((s?.leading ?? 1.4) * 180)}" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr>${face(font(s?.font))}${colour(text)}<w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr></w:style>${paragraph('BodyText', 'Body Text', size, '', '<w:spacing w:after="40"/>')}${paragraph('Letter', 'Letter', size, '', '<w:spacing w:before="160" w:after="160"/>')}<w:style w:type="character" w:customStyle="1" w:styleId="Dates"><w:name w:val="Dates"/><w:rPr><w:b w:val="0"/><w:color w:val="5B6472"/></w:rPr></w:style>${paragraph('Title', 'Title', Math.round(size * 2.1), `${face(font(s?.headFont))}<w:b/>`, '<w:spacing w:after="20"/>')}${paragraph('Subtitle', 'Subtitle', Math.round(size * 1.2), colour(accent), '<w:spacing w:after="60"/>')}${paragraph('Contact', 'Contact', size - 1, '<w:color w:val="5B6472"/>', '<w:spacing w:after="120"/>')}${paragraph('Heading1', 'heading 1', Math.round(size * 1.15), `${face(font(s?.headFont))}<w:b/>${colour(accent)}`, `<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="${accent.slice(1).toUpperCase()}"/></w:pBdr><w:spacing w:before="220" w:after="90"/><w:outlineLvl w:val="0"/>`)}${paragraph('Heading2', 'heading 2', size, '<w:b/>', '<w:keepNext/><w:spacing w:before="90" w:after="0"/><w:outlineLvl w:val="1"/>')}${paragraph('ListBullet', 'List Bullet', size, '', '<w:numPr><w:numId w:val="1"/></w:numPr><w:spacing w:after="20"/>')}${paragraph('Clause', 'Clause', Math.max(14, size - 5), '<w:color w:val="5B6472"/>', '<w:spacing w:before="240"/>')}</w:styles>`,
    'word/numbering.xml': `${head}<w:numbering ${ns}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:pPr><w:ind w:left="284" w:hanging="227"/></w:pPr><w:rPr>${colour(accent)}</w:rPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`,
  };
  return zipSync({ ...Object.fromEntries(Object.entries(files).map(([path, xml]) => [path, strToU8(xml)])), ...(photo ? { 'word/media/photo.jpg': photo } : {}) });
}
