import { useEffect } from 'react'
import { CheckCircle2, PhoneCall, ShieldAlert, ShieldCheck, X } from 'lucide-react'
import { EMERGENCY_PHONE, EMERGENCY_TEL_URI } from '../data/medSimplifyData'
import {
  CONSENT_CHECKPOINT_META,
  NASIBI_TENANT,
  parseNasibiActions,
  resolveNasibiUrl,
  type ConsentCheckpoint,
  type NasibiAction,
  type NasibiActionEventDetail,
} from '../utils/nasibiBridge'

interface NasibiEmbedBridgeProps {
  onActions: (actions: NasibiAction[]) => void
  pendingConsent: ConsentCheckpoint | null
  onApproveConsent: (checkpoint: ConsentCheckpoint) => void
  onDismissConsent: () => void
  publicEmergencyFlags: string[] | null
  onDismissPublicEmergency: () => void
  bridgeNotice: string | null
  onDismissBridgeNotice: () => void
}

export function NasibiEmbedBridge({
  onActions,
  pendingConsent,
  onApproveConsent,
  onDismissConsent,
  publicEmergencyFlags,
  onDismissPublicEmergency,
  bridgeNotice,
  onDismissBridgeNotice,
}: NasibiEmbedBridgeProps) {
  useEffect(() => {
    const nasibiBaseUrl = resolveNasibiUrl(import.meta.env.VITE_NASIBI_URL as string | undefined)
    const scriptSelector = 'script[data-med-simplify-nasibi-embed="true"]'

    if (!document.querySelector(scriptSelector)) {
      const script = document.createElement('script')
      script.src = `${nasibiBaseUrl}/embed.js`
      script.async = true
      script.dataset.tenant = NASIBI_TENANT
      script.dataset.bottom = '16px'
      script.dataset.right = '16px'
      script.dataset.medSimplifyNasibiEmbed = 'true'
      document.body.appendChild(script)
    }
  }, [])

  useEffect(() => {
    const handleNasibiAction = (event: Event) => {
      const detail = (event as CustomEvent<NasibiActionEventDetail>).detail
      const actions = parseNasibiActions(detail)
      if (actions.length > 0) {
        onActions(actions)
      }
    }

    window.addEventListener('nasibi:action', handleNasibiAction)
    return () => window.removeEventListener('nasibi:action', handleNasibiAction)
  }, [onActions])

  const consentMeta = pendingConsent ? CONSENT_CHECKPOINT_META[pendingConsent] : null

  return (
    <>
      {/* Public-site Emergency Override Alert (when triggered outside Patient Portal) */}
      {publicEmergencyFlags && (
        <div
          role="alert"
          className="no-print fixed inset-x-4 top-20 z-50 mx-auto max-w-2xl rounded-3xl border-2 border-red-600 bg-red-50 p-5 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--emergency)] text-white">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-red-700">
                  Nasībī Emergency Override Active
                </p>
                <h3 className="mt-0.5 text-lg font-extrabold text-red-950">
                  Urgent Warning Sign Detected — Call {EMERGENCY_PHONE} Now
                </h3>
                {publicEmergencyFlags.length > 0 && (
                  <p className="mt-1 text-xs text-red-900">
                    Flagged: <strong>{publicEmergencyFlags.join(', ')}</strong>
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissPublicEmergency}
              className="rounded-lg p-1.5 text-red-700 hover:bg-red-100"
              aria-label="Dismiss emergency alert"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a
              href={EMERGENCY_TEL_URI}
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--emergency)] px-5 py-3 font-heading text-sm font-extrabold text-white shadow-md transition hover:bg-[var(--emergency-dark)]"
            >
              <PhoneCall className="h-4 w-4 animate-pulse" />
              <span>DIAL {EMERGENCY_PHONE} NOW</span>
            </a>
            <button
              type="button"
              onClick={onDismissPublicEmergency}
              className="rounded-xl border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-900 hover:bg-red-100"
            >
              Not an emergency — dismiss
            </button>
          </div>
        </div>
      )}

      {/* Explicit Consent Checkpoint Modal requested by Nasībī */}
      {pendingConsent && consentMeta && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={consentMeta.title}
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-3xl border border-purple-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--brand-tint)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary-dark)]">
                <ShieldCheck className="h-4 w-4 text-[var(--brand-accent)]" />
                <span>Explicit Consent Required</span>
              </div>
              <button
                type="button"
                onClick={onDismissConsent}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close consent prompt"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="mt-3 font-heading text-xl font-extrabold text-slate-900">
              {consentMeta.title}
            </h3>
            <p className="mt-1 text-xs font-semibold text-[var(--brand-accent)]">
              {consentMeta.step}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {consentMeta.description}
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={onDismissConsent}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Decline for Now
              </button>
              <button
                type="button"
                onClick={() => onApproveConsent(pendingConsent)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>I Consent & Record Checkpoint</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle status toast for synced Nasībī actions */}
      {bridgeNotice && (
        <div
          role="status"
          className="no-print fixed bottom-20 left-4 z-40 flex max-w-sm items-center gap-2.5 rounded-2xl border border-purple-200 bg-white px-4 py-3 text-xs font-medium text-slate-800 shadow-lg"
        >
          <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
          <span className="flex-1">{bridgeNotice}</span>
          <button
            type="button"
            onClick={onDismissBridgeNotice}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </>
  )
}
