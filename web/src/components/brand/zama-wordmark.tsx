/**
 * A plain stand-in for Zama's wordmark, drawn here in their yellow. To use the official file, replace the
 * contents of this component; nothing else in the app draws the name as a logo.
 * Keep it on a dark surface: the yellow is too light for white.
 */
export function ZamaWordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 176 44" className={className} role="img" aria-label="Zama" fill="none" stroke="#FFD208" strokeWidth="9" strokeLinejoin="miter" strokeMiterlimit="10">
      <path d="M3 6.5H33L8.5 37.5H37" />
      <path d="M44 42 62 7 80 42M51 31.5H73" />
      <path d="M91 42V9L108.5 31 126 9V42" strokeLinejoin="round" />
      <path d="M136 42 154 7 172 42M143 31.5H165" />
    </svg>
  );
}
