interface MizanIconProps {
  className?: string;
  strokeColor?: string;
  dotColor?: string;
  strokeWidth?: number;
}

/**
 * The Mizan mark: two nested diamonds with a gold point at the centre.
 * Decorative; the wordmark beside it already names the product.
 */
export default function MizanIcon({
  className = 'w-10 h-10',
  strokeColor = 'currentColor',
  dotColor = '#B08D57',
  strokeWidth = 14,
}: MizanIconProps) {
  return (
    <svg
      viewBox="0 0 512 512"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke={strokeColor} strokeWidth={strokeWidth} fill="none" strokeLinejoin="round">
        <path d="M256 118 L368 256 L256 394 L144 256 Z" />
        <path d="M256 174 L322 256 L256 338 L190 256 Z" />
      </g>
      <circle cx="256" cy="256" r="20" fill={dotColor} />
    </svg>
  );
}
