/**
 * Lightweight hand-drawn SVG arrows, ingredient doodles, and graphic accents
 * that give mise. its playful studio-crafted character.
 */

export function HandArrow({ className = '', color = 'currentColor', flip = false }) {
  return (
    <svg
      width="74"
      height="36"
      viewBox="0 0 74 36"
      fill="none"
      className={className}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <path
        d="M3 25C18 10 38 7 66 17"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M57 8L69 17.5L56 26"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SparkleStar({ size = 28, color = '#F6C945', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M18 2L22 14L34 18L22 22L18 34L14 22L2 18L14 14L18 2Z"
        fill={color}
        stroke="#171717"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TomatoDoodle({ size = 56, className = '', style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <ellipse cx="32" cy="37" rx="23" ry="20" fill="#F04B32" stroke="#171717" strokeWidth="3" />
      <path d="M21 20C27 25 32 16 32 12C32 16 37 25 43 20" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
      <path d="M20 19L32 23L44 19L36 14L32 10L28 14L20 19Z" fill="#B8D9C4" stroke="#171717" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M18 34C18 29 22 26 26 26" stroke="#F8F5ED" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function EggDoodle({ size = 58, className = '', style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M27 11C41 9 54 18 55 31C56 44 46 53 33 54C20 55 9 47 10 34C11 22 15 13 27 11Z"
        fill="#F8F5ED"
        stroke="#171717"
        strokeWidth="3"
      />
      <circle cx="34" cy="33" r="11" fill="#F6C945" stroke="#171717" strokeWidth="2.5" />
      <circle cx="30" cy="29" r="3" fill="#F8F5ED" />
    </svg>
  );
}

export function ChiliDoodle({ size = 56, className = '', style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d="M44 16C48 25 45 43 26 52C20 55 15 51 19 46C28 36 33 27 32 18C32 13 41 11 44 16Z"
        fill="#F04B32"
        stroke="#171717"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M36 14C37 9 42 7 47 9" stroke="#171717" strokeWidth="3" strokeLinecap="round" />
      <path d="M31 19C35 16 40 16 44 19" stroke="#B8D9C4" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}
