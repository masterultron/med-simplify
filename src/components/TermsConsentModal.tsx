import { CheckCircle2, ShieldAlert, X } from 'lucide-react'
import { EMERGENCY_PHONE, EMERGENCY_TEL_URI } from '../data/medSimplifyData'

interface TermsConsentModalProps {
  open: boolean
  onClose: () => void
}

export function TermsConsentModal({ open, onClose }: TermsConsentModalProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-modal-title"
    >
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Clinical Guardrails & Privacy
            </p>
            <h2 id="terms-modal-title" className="mt-1 text-2xl font-bold text-slate-900">
              Med Simplify Terms & Consent Policy
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Close terms modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-slate-700">
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-900">
            <div className="flex items-center gap-2 font-heading font-bold">
              <ShieldAlert className="h-5 w-5 text-[var(--emergency)]" />
              Emergency Disclaimer
            </div>
            <p className="mt-1">
              Med Simplify telehealth and the Nasībī AI intake assistant are not substitutes for
              emergency hospital care. For life-threatening symptoms, call our emergency direct line{' '}
              <a href={EMERGENCY_TEL_URI} className="font-bold underline">
                {EMERGENCY_PHONE}
              </a>{' '}
              or go to the nearest emergency department immediately.
            </p>
          </div>

          <section>
            <h3 className="font-heading text-base font-bold text-slate-900">
              1. Consent at Every Step
            </h3>
            <ul className="mt-2 space-y-2">
              {[
                'Registration Consent: You confirm your identity, age, and permission to create a Med Simplify Patient Portal record.',
                'AI Intake Consent: You explicitly agree before Nasībī collects your symptom history to generate a Clinician Handover.',
                'Laboratory Consent: Partner laboratories share your investigation results with Med Simplify only with your explicit authorization.',
                'Pharmacy & Hospital Continuity Consent: Prescriptions, referrals, and hospital continuity updates are shared only with authorized partner facilities.',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="font-heading text-base font-bold text-slate-900">
              2. Strict AI vs. Clinician Boundary
            </h3>
            <p className="mt-1">
              Nasībī assists only with structured registration, symptom history (PC, HPC, medical
              history, ROS), clinician handover drafting, documentation, and clinician-approved
              follow-ups. All safety screening, triage, clinical consultations, diagnoses,
              investigations, and prescriptions are performed exclusively by qualified healthcare
              professionals.
            </p>
          </section>

          <section>
            <h3 className="font-heading text-base font-bold text-slate-900">
              3. Delivery, Referrals & Availability
            </h3>
            <p className="mt-1">
              Medication delivery through licensed partner pharmacies and ambulance coordination
              (including Bistit Hospital’s ambulance service in Katsina) are subject to location,
              availability, clinical suitability, and applicable regulations. Hospital admission is
              determined by the receiving hospital’s clinical team.
            </p>
          </section>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  )
}
