/** Drawn, because the display font has no infinity sign. */
export const InfinityMark = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 64 32" className={className} fill="none" stroke="currentColor" strokeWidth="9" role="img" aria-label="Infinity">
    <path d="M32 16C26 8 21 5.5 16 5.5a10.5 10.5 0 0 0 0 21c5 0 10-2.5 16-10.5s11-10.5 16-10.5a10.5 10.5 0 0 1 0 21c-5 0-10-2.5-16-10.5Z" />
  </svg>
)
