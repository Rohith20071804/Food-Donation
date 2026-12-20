export default function BridgeLogo({ className = 'h-9 w-9' }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="48" height="48" rx="14" className="fill-brand-600" />
      <path
        d="M8 31C12.5 21 18.5 16 24 16C29.5 16 35.5 21 40 31"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path d="M7 31H41" stroke="#059669" strokeWidth="3" strokeLinecap="round" />
      <path d="M16 23.5V31M24 16.5V31M32 23.5V31" stroke="#B9CFE7" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="24" cy="11.5" r="2.5" fill="#34D399" />
    </svg>
  );
}
