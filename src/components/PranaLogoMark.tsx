interface PranaLogoMarkProps {
  size?: number;
  className?: string;
}

/**
 * Minimal PRANA emblem: a calm rounded square framing a subtle breath-wave
 * pulse line that adapts automatically to the active accent color and theme.
 */
export function PranaLogoMark({ size = 24, className = "" }: PranaLogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect
        width="28"
        height="28"
        rx="8"
        fill="var(--accent-primary)"
      />
      <path
        d="M5.5 14.5H9.2L11.4 9.2L14.2 18.8L16.7 12.2L18.4 14.5H22.5"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
