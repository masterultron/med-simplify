import { useState } from 'react'
import { Ambulance, ArrowLeft, CheckCircle2, ClipboardCheck, FlaskConical, Pill } from 'lucide-react'
import type { HandoverSummary } from '../types/medSimplify'

interface ClinicianViewProps {
  handovers: HandoverSummary[]
  onCompleteClinicianReview: (payload: {
    handoverId: string
    triageStatus: HandoverSummary['triageStatus']
    assessment: string
    plan: string
    issueLabTests?: string
    issuePrescription?: string
    coordinateHospitalReferral: boolean
  }) => void
  onBackToPatient: () => void
}

export function ClinicianView({
  handovers,
  onCompleteClinicianReview,
  onBackToPatient,
}: ClinicianViewProps) {
  const [selectedId, setSelectedId] = useState(handovers[0]?.id ?? '')
  const selected = handovers.find((h) => h.id === selectedId) ?? handovers[0]

  const [triage, setTriage] = useState<HandoverSummary['triageStatus']>('Routine')
  const [assessment, setAssessment] = useState('')
  const [plan, setPlan] = useState('')
  const [labTests, setLabTests] = useState('')
  const [rxNote, setRxNote] = useState('')
  const [hospitalReferral, setHospitalReferral] = useState(false)
  const [savedBanner, setSavedBanner] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selected || !assessment.trim() || !plan.trim()) return
    onCompleteClinicianReview({
      handoverId: selected.id,
      triageStatus: triage,
      assessment: assessment.trim(),
      plan: plan.trim(),
      issueLabTests: labTests.trim() || undefined,
      issuePrescription: rxNote.trim() || undefined,
      coordinateHospitalReferral: hospitalReferral,
    })
    setSavedBanner(true)
    setAssessment('')
    setPlan('')
    setLabTests('')
    setRxNote('')
    setHospitalReferral(false)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-slate-900 p-6 text-white">
        <div>
          <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#fee4f3]">
            Clinician-Only Workspace (Steps 6, 8 & 9)
          </p>
          <h1 className="mt-1 text-2xl font-extrabold">
            Nasībī Handover Queue & Clinical Management
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Demo clinician view showing how AI-collected handovers flow into clinician-led triage,
            diagnosis, lab requests, prescriptions, and hospital/ambulance coordination.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToPatient}
          className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Patient Portal
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        {/* Handover Queue */}
        <div className="space-y-3 lg:col-span-2">
          <h2 className="text-base font-bold text-slate-900">
            Incoming Nasībī Handovers ({handovers.length})
          </h2>
          {handovers.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => {
                setSelectedId(h.id)
                setSavedBanner(false)
              }}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                selected?.id === h.id
                  ? 'border-[var(--brand-primary)] bg-white shadow-xs ring-1 ring-[var(--brand-primary)]'
                  : 'border-slate-200 bg-white/70 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900">
                  {h.patientName} ({h.patientAge}y)
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    h.redFlagsDetected.length > 0
                      ? 'bg-red-100 text-red-800'
                      : 'bg-[var(--brand-tint)] text-[var(--brand-primary)]'
                  }`}
                >
                  {h.triageStatus}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-slate-700">{h.presentingComplaint}</p>
              <p className="mt-1 text-[11px] text-slate-500">
                {h.id} · {h.createdAt}
              </p>
            </button>
          ))}
        </div>

        {/* Selected Handover + Clinician Management Form */}
        {selected && (
          <div className="space-y-5 lg:col-span-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">
                  Step 7 · Structured Handover ({selected.id})
                </h3>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  Consent Verified
                </span>
              </div>
              <dl className="mt-4 space-y-3 text-xs">
                <div>
                  <dt className="font-bold uppercase text-slate-500">Presenting Complaint (PC)</dt>
                  <dd className="mt-0.5 text-slate-800">{selected.presentingComplaint}</dd>
                </div>
                <div>
                  <dt className="font-bold uppercase text-slate-500">History of PC (HPC)</dt>
                  <dd className="mt-0.5 text-slate-800">{selected.historyOfPresentingComplaint}</dd>
                </div>
                <div>
                  <dt className="font-bold uppercase text-slate-500">Medical / Drug / Allergy History</dt>
                  <dd className="mt-0.5 text-slate-800">{selected.medicalHistory}</dd>
                </div>
                <div>
                  <dt className="font-bold uppercase text-slate-500">Review of Systems (ROS)</dt>
                  <dd className="mt-0.5 text-slate-800">{selected.reviewOfSystems}</dd>
                </div>
              </dl>
            </div>

            <form
              onSubmit={handleSave}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-[var(--brand-primary)]" />
                <h3 className="text-base font-bold text-slate-900">
                  Steps 6, 8 & 9 · Clinician Triage, Assessment & Management
                </h3>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Step 6 · Safety Screening & Triage Level
                </label>
                <select
                  value={triage}
                  onChange={(e) => setTriage(e.target.value as HandoverSummary['triageStatus'])}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="Routine">Routine Telehealth</option>
                  <option value="Urgent">Urgent Same-Day Review</option>
                  <option value="Emergency Escalated">Emergency Escalated (Hospital / Ambulance)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Step 8 · Clinical Assessment *
                </label>
                <textarea
                  required
                  rows={2}
                  value={assessment}
                  onChange={(e) => setAssessment(e.target.value)}
                  placeholder="Enter clinician impression & assessment..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600">
                  Step 9 · Management & Approved Patient Instructions *
                </label>
                <textarea
                  required
                  rows={2}
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  placeholder="Treatment plan, red-flag return precautions, and follow-up interval..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-600">
                    <FlaskConical className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                    Issue Printable Lab Request (optional)
                  </label>
                  <input
                    type="text"
                    value={labTests}
                    onChange={(e) => setLabTests(e.target.value)}
                    placeholder="e.g., Malaria RDT, FBC"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-600">
                    <Pill className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                    Issue Prescription (optional)
                  </label>
                  <input
                    type="text"
                    value={rxNote}
                    onChange={(e) => setRxNote(e.target.value)}
                    placeholder="e.g., Artemether-Lumefantrine 80/480mg"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <input
                  type="checkbox"
                  checked={hospitalReferral}
                  onChange={(e) => setHospitalReferral(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[var(--brand-primary)]"
                />
                <span>
                  <strong className="inline-flex items-center gap-1">
                    <Ambulance className="h-3.5 w-3.5" />
                    Initiate Step 7 Hospital Referral & Ambulance Coordination
                  </strong>{' '}
                  (prepares referral letter & coordinates partner hospital / Bistit Hospital
                  ambulance in Katsina where available).
                </span>
              </label>

              <button
                type="submit"
                className="w-full rounded-xl bg-[var(--brand-primary)] py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
              >
                Save Clinical Review & Sync to Patient Portal
              </button>

              {savedBanner && (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  Synced! Switch back to the Patient Portal to see the updated consultation,
                  printable lab form, or prescription.
                </div>
              )}
            </form>
          </div>
        )}
      </div>
    </main>
  )
}
