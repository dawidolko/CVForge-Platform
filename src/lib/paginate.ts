/* Decides which blocks of a sheet move to the next page, so preview and print break in the same places.
   pageSpacers: Returns the extra space to put above each block. Blocks must be listed in reading order within
   their column; positions are those of the unbroken sheet.
   A couple of pixels of rounding must not create an empty page. */

export type Block = { top: number; height: number; column: number; force?: boolean };

export function pageSpacers(blocks: Block[], pageHeight: number, marginTop: number, marginBottom: number): number[] {
  const shift = new Map<number, number>();
  return blocks.map((block) => {
    const moved = shift.get(block.column) ?? 0;
    const top = block.top + moved;
    const page = Math.floor(top / pageHeight);
    const limit = (page + 1) * pageHeight - marginBottom;
    let push = 0;
    if (block.force && top - page * pageHeight > marginTop + 2) {
      push = (page + 1) * pageHeight + marginTop - top;
    } else if (top + block.height > limit && block.height <= pageHeight - marginTop - marginBottom) {
      push = (page + 1) * pageHeight + marginTop - top;
    } else if (page > 0 && top - page * pageHeight < marginTop) {
      push = page * pageHeight + marginTop - top;
    }
    if (push) shift.set(block.column, moved + push);
    return push;
  });
}

export function pageCount(contentHeight: number, pageHeight: number): number {
  return Math.max(1, Math.ceil((contentHeight - 3) / pageHeight));
}
