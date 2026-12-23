/* The mark: a sheet with a folded corner and a tick of three lines. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} aria-hidden="true" className="logomark">
      <path d="M5 4.500A2.500 2.500 0 0 1 7.500 2H17l6 6v15.500a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 5 23.500z" fill="var(--primary,#0e6b54)" />
      <path d="M17 2l6 6h-4.500A1.500 1.500 0 0 1 17 6.500z" fill="var(--on-primary,#fff)" fillOpacity=".45" />
      <path d="m9.500 15.200 3.300 3.300 6-7" fill="none" stroke="var(--on-primary,#fff)" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
