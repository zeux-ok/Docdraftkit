interface LogoProps {
  className?: string;
}

export function LogoMark({ className = 'w-8 h-8' }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="12" fill="#312E81" />
      <path
        d="M13 10.5C13 9.11929 14.1193 8 15.5 8H27.5L35 15.5V37.5C35 38.8807 33.8807 40 32.5 40H15.5C14.1193 40 13 38.8807 13 37.5V10.5Z"
        fill="#FFFFFF"
      />
      <path d="M27.5 8V14C27.5 14.8284 28.1716 15.5 29 15.5H35L27.5 8Z" fill="#C7D2FE" />
      <rect x="17.5" y="19" width="10.5" height="2.4" rx="1.2" fill="#4338CA" />
      <rect x="17.5" y="24" width="13" height="2.2" rx="1.1" fill="#94A3B8" />
      <rect x="17.5" y="28.8" width="9" height="2.2" rx="1.1" fill="#94A3B8" />
      <path
        d="M26.8 33.2L35.4 24.6C36.18 23.82 37.45 23.82 38.23 24.6L38.4 24.77C39.18 25.55 39.18 26.82 38.4 27.6L29.8 36.2L25.8 37.2L26.8 33.2Z"
        fill="#F59E0B"
      />
      <path d="M26.8 33.2L29.8 36.2L25.8 37.2L26.8 33.2Z" fill="#B45309" />
    </svg>
  );
}
