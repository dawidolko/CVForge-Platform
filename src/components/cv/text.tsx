/* Text on the sheet: light markup for bold, italic and links turned into elements.
   hint: Shown in the editor while the field is empty. */
export type TextProps = {
  path: string; value: string; className?: string; as?: 'p' | 'span' | 'div';
  hint?: string; multi?: boolean; label?: string;
};
export type TextComponent = (props: TextProps) => React.ReactNode;

const TOKEN = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|\[([^\]\n]+)\]\(((?:https?:|mailto:|tel:)[^)\s]+)\)/;

export function rich(text: string, key = 0): React.ReactNode[] {
  const m = text.match(TOKEN);
  if (!m || m.index === undefined) return text ? [text] : [];
  const inner = m[1] !== undefined ? <strong key={key}>{rich(m[1])}</strong> : m[2] !== undefined ? <em key={key}>{rich(m[2])}</em> : <a key={key} href={m[4]}>{m[3]}</a>;
  return [text.slice(0, m.index), inner, ...rich(text.slice(m.index + m[0].length), key + 1)];
}

export const StaticText: TextComponent = ({ value, className, as: Tag = 'span' }) => (value.trim() ? <Tag className={className}>{rich(value)}</Tag> : null);
