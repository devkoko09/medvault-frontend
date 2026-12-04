export default function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold ${className}`}>
      <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#2563eb" />
        <g transform="rotate(-45 16 16)">
          <rect x="6" y="11" width="20" height="10" rx="5" fill="none" stroke="#fff" strokeWidth="2.4" />
          <line x1="16" y1="11" x2="16" y2="21" stroke="#fff" strokeWidth="2.4" />
        </g>
      </svg>
      MedVault
    </span>
  )
}