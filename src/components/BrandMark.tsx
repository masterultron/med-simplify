import { PhoneCall } from 'lucide-react'
import { EMERGENCY_PHONE, EMERGENCY_TEL_URI } from '../data/medSimplifyData'

interface BrandMarkProps {
  variant?: 'horizontal' | 'stacked'
  className?: string
}

export function BrandMark({ variant = 'horizontal', className = '' }: BrandMarkProps) {
  if (variant === 'stacked') {
    return (
      <img
        src="/assets/med-simplify-stacked.png"
        alt="Med Simplify"
        className={`h-24 w-auto select-none object-contain ${className}`}
      />
    )
  }

  return (
    <img
      src="/assets/med-simplify-horizontal.png"
      alt="Med Simplify"
      className={`h-11 w-auto select-none object-contain sm:h-12 ${className}`}
    />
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
