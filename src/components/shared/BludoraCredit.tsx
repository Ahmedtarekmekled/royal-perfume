import { useId } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DEVELOPER_URL } from '@/lib/social';

/** Small "Website by Bludora Software" card (dark-footer variant of the Cangday one). */
export default function BludoraCredit({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  const g = (name: string) => `${id}-${name}`;

  return (
    <a
      href={DEVELOPER_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Website by Bludora Software"
      className={`group inline-flex items-center gap-3 rounded-sm border border-gray-800 bg-white/[0.03] px-3 py-2.5 text-left transition-colors hover:border-[#0BB8FF]/50 ${className}`}
    >
      <svg
        viewBox="0 0 120 84"
        className="h-8 md:h-9 w-auto shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={g('cloud')} x1="20" y1="6" x2="104" y2="74" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#22D3F5" />
            <stop offset="0.38" stopColor="#0A5CFF" />
            <stop offset="0.8" stopColor="#1336E8" />
            <stop offset="1" stopColor="#8B4DFF" />
          </linearGradient>
          <radialGradient id={g('shade')} cx="58" cy="62" r="40" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#06115E" stopOpacity="0.75" />
            <stop offset="1" stopColor="#06115E" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={g('glow')} cx="56" cy="14" r="26" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#5EEBFF" stopOpacity="0.8" />
            <stop offset="1" stopColor="#5EEBFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={g('arrow')} x1="16" y1="68" x2="84" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#3FA2FF" />
            <stop offset="0.55" stopColor="#BFE0FF" />
            <stop offset="1" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>
        <g fill={`url(#${g('cloud')})`}>
          <circle cx="36" cy="46" r="22" />
          <circle cx="62" cy="33" r="28" />
          <circle cx="90" cy="49" r="20" />
          <rect x="36" y="44" width="54" height="25" />
        </g>
        <g fill={`url(#${g('shade')})`}>
          <circle cx="36" cy="46" r="22" />
          <circle cx="90" cy="49" r="20" />
          <rect x="36" y="44" width="54" height="25" />
        </g>
        <circle cx="62" cy="33" r="28" fill={`url(#${g('glow')})`} />
        <path
          d="M14 62 C 30 74, 56 62, 76 30"
          fill="none"
          stroke={`url(#${g('arrow')})`}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path d="M89 10 L 63 18 L 86 37 Z" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
      </svg>

      <span className="leading-tight">
        <span className="block text-[9px] md:text-[10px] uppercase tracking-[0.2em] text-gray-500">Website by</span>
        <span className="mt-1 flex items-center gap-1.5">
          <span className="font-sans font-extrabold uppercase tracking-[0.06em] text-sm md:text-base">
            <span className="bg-gradient-to-b from-[#0BB8FF] to-[#0A4DFF] bg-clip-text text-transparent">Blu</span>
            <span className="text-white">dora</span>
          </span>
          <span className="text-[10px] md:text-[11px] font-medium text-gray-500">Software</span>
          <ArrowUpRight
            className="h-3.5 w-3.5 text-gray-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0BB8FF]"
            aria-hidden="true"
          />
        </span>
      </span>
    </a>
  );
}
