interface BrandLogoProps {
  className?: string;
}

/**
 * #13 Broken Hex Mesh — Carbon & Tungsten Copper architectural protocol emblem.
 */
export function BrandLogo({ className = "h-5 w-5" }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 9L51 20V36"
        stroke="#f3efe9"
        strokeWidth="5.4"
        strokeLinecap="square"
      />
      <path
        d="M51 44L32 55L13 44V28"
        stroke="#d18452"
        strokeWidth="5.4"
        strokeLinecap="square"
      />
      <path
        d="M13 20L24 13.5"
        stroke="#e8a87c"
        strokeWidth="5.4"
        strokeLinecap="square"
      />
      <polygon
        points="32,22.5 40.2,27.25 40.2,36.75 32,41.5 23.8,36.75 23.8,27.25"
        fill="#f3efe9"
      />
    </svg>
  );
}
