/* The CVForge mark: a sheet struck on an anvil. */
export function LogoMark({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="8" fill="#141110" />
      <path d="M22 8h15l8 8v18H22z" fill="#fbf5ee" />
      <path d="M27 18h9M27 24h13M27 29h13" stroke="#141110" strokeWidth="2.6" />
      <path d="M8 38h48c-2 6-8 8-14 8v4l6 7H16l6-7v-4c-7 0-12-3-14-8z" fill="#ff7a30" />
    </svg>
  );
}
