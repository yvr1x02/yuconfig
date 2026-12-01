/** YuConfig wordmark: a small enamel shop sign hanging from two wires. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 32" className="h-7 w-auto" aria-hidden>
        <path d="M12 2 L20 8 L28 2" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <rect x="2" y="8" width="36" height="22" rx="4" fill="#1f4d3a" />
        <rect x="5" y="11" width="30" height="16" rx="2" fill="none" stroke="#c8963e" strokeWidth="1.2" />
      </svg>
      <span className="font-display text-2xl leading-none tracking-tight">YuConfig</span>
    </span>
  );
}
