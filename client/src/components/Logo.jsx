import { Link } from 'react-router-dom';

export function LogoMark({ className = 'h-9 w-9', pulse = false }) {
  return (
    <svg viewBox="0 0 48 48" className={`${className} ${pulse ? 'beat' : ''}`} fill="none" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#141B12" />
      <path d="M24 36V22" stroke="#86EF21" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M24 24c0-6 4-9 10-9 0 6-4 9-10 9Z" fill="#86EF21" />
      <path d="M24 28c0-5-3-7-8-7 0 5 3 7 8 7Z" fill="#86EF21" fillOpacity=".55" />
      <circle cx="24" cy="38" r="2.6" fill="#0EA5E9" />
      <circle cx="14" cy="36" r="1.4" fill="#F7F9F2" />
      <circle cx="34" cy="36" r="1.4" fill="#F7F9F2" />
      <path d="M14 36l10 2 10-2" stroke="#F7F9F2" strokeOpacity=".5" strokeWidth=".8" />
    </svg>
  );
}

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <LogoMark />
      <span className={`font-heading text-xl font-semibold tracking-tight ${light ? 'text-white' : 'text-[#141B12]'}`}>
        Glean<span className="text-[#5fc40f]">Grid</span>
      </span>
    </Link>
  );
}