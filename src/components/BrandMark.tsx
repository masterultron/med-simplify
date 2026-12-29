import { PhoneCall } from 'lucide-react'
import { EMERGENCY_PHONE, EMERGENCY_TEL_URI } from '../data/medSimplifyData'

interface BrandMarkProps {
  compact?: boolean
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm"
        style={{ background: 'linear-gradient(135deg, var(--brand-primary), var(--brand-accent))' }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
          <rect x="13" y="5" width="6" height="22" rx="2.5" fill="currentColor" />
          <rect x="5" y="13" width="22" height="6" rx="2.5" fill="currentColor" />
          <circle cx="24" cy="8" r="2.5" fill="#A7F3D0" />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="font-heading text-lg font-extrabold tracking-tight text-[var(--brand-primary-dark)]">
            MED SIMPLIFY
          </div>
          <div className="font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--brand-accent)]">
            Care, Simplified
          </div>
        </div>
      )}
    </div>
  )
}

interface EmergencyOverrideButtonProps {
  onOverride?: () => void
  size?: 'default' | 'large'
  className?: string
}

export function EmergencyOverrideButton({
  onOverride,
  size = 'default',
  className = '',
}: EmergencyOverrideButtonProps) {
  const isLarge = size === 'large'
  return (
    <a
      href={EMERGENCY_TEL_URI}
      onClick={() => {
        onOverride?.()
      }}
      className={`inline-flex items-center justify-center gap-2.5 rounded-xl bg-[var(--emergency)] font-heading font-bold text-white shadow-md transition hover:bg-[var(--emergency-dark)] focus:outline-none focus:ring-4 focus:ring-red-300 ${
        isLarge ? 'px-6 py-3.5 text-base' : 'px-4 py-2.5 text-sm'
      } ${className}`}
      aria-label={`Emergency direct line ${EMERGENCY_PHONE}`}
    >
      <PhoneCall className={isLarge ? 'h-5 w-5 animate-pulse' : 'h-4 w-4'} />
      <span>EMERGENCY · {EMERGENCY_PHONE}</span>
    </a>
  )
}
