export function BrandGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <g fill="currentColor">
        <path d="M25 14H36.5L56.25 45.1L50.5 54.1L34.5 29V75H25V14Z" />
        <path d="M83.5 14H95V75H85.5V29L36.5 106H25L83.5 14Z" />
        <path d="M69.5 65.9L95 106H83.5L63.75 74.9L69.5 65.9Z" />
      </g>
    </svg>
  );
}
