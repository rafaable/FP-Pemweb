export function BuihLogo({ light = false, subtitle = '' }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#06B6D4] to-[#0097A7] text-white shadow-sm">
        <svg viewBox="0 0 36 36" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M18 8a3 3 0 1 1 2.8 4H18v2.5" strokeLinecap="round" />
          <path d="M18 14.5 6.5 22.5A2.5 2.5 0 0 0 8 27h20a2.5 2.5 0 0 0 1.5-4.5L18 14.5Z" strokeLinejoin="round" />
          <circle cx="28" cy="9" r="2.2" fill="#FACC15" stroke="none" />
        </svg>
      </div>
      <div className="leading-tight">
        <div className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-[#0B2B46]'}`}>
          BUIH
        </div>
        {subtitle && (
          <div className={`text-[11px] font-medium ${light ? 'text-cyan-200' : 'text-slate-500'}`}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
