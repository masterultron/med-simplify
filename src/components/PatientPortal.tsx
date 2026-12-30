import { useEffect, useState } from 'react'
import {
  Activity,
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  FlaskConical,
  HeartPulse,
  Newspaper,
  PhoneCall,
  Pill,
  Printer,
  ShieldCheck,
  Stethoscope,
  Truck,
} from 'lucide-react'
import {
  EMERGENCY_PHONE,
  EMERGENCY_TEL_URI,
  HEALTH_ARTICLES,
  HEALTH_SCOOP_ITEMS,
} from '../data/medSimplifyData'
import type {
  Appointment,
  CareSubTab,
  Consultation,
  HandoverSummary,
  LabRequest,
  LabResult,
  PatientProfile,
  PortalPillar,
  Prescription,
  RecordsSubTab,
} from '../types/medSimplify'
import type { FollowupReminder, IntakeFormPatch } from '../utils/nasibiBridge'
import { NasibiIntakePanel } from './NasibiIntakePanel'

interface PatientPortalProps {
  patient: PatientProfile
  appointments: Appointment[]
  consultations: Consultation[]
  prescriptions: Prescription[]
  labRequests: LabRequest[]
  labResults: LabResult[]
  followupReminders: FollowupReminder[]
  emergencyOverridden: boolean
  emergencyRedFlags: string[]
  intakeConsentVerified: boolean
  externalIntakePatch: IntakeFormPatch | null
  externalHandover: HandoverSummary | null
  onTriggerEmergencyOverride: (flags?: string[]) => void
  onResetEmergencyOverride: () => void
  onIntakeConsentChange: (consented: boolean) => void
  onSubmitHandover: (handover: HandoverSummary, channel: 'Secure Chat' | 'Video Consultation') => void
  onBookAppointment: (apt: Appointment) => void
  onRequestPharmacyDelivery: (rxId: string) => void
  onToggleLabConsent: (reqId: string) => void
  onRecordConsent: (step: string, description: string) => void
  onSwitchToClinician: () => void
}

export function PatientPortal({
  patient,
  appointments,
  consultations,
  prescriptions,
  labRequests,
  labResults,
  followupReminders,
  emergencyOverridden,
  emergencyRedFlags,
  intakeConsentVerified,
  externalIntakePatch,
  externalHandover,
  onTriggerEmergencyOverride,
  onResetEmergencyOverride,
  onIntakeConsentChange,
  onSubmitHandover,
  onBookAppointment,
  onRequestPharmacyDelivery,
  onToggleLabConsent,
  onRecordConsent,
  onSwitchToClinician,
}: PatientPortalProps) {
  const [pillar, setPillar] = useState<PortalPillar>('my-care')
  const [careTab, setCareTab] = useState<CareSubTab>('speak')
  const [recordsTab, setRecordsTab] = useState<RecordsSubTab>('history')
  const [printableLab, setPrintableLab] = useState<LabRequest | null>(null)

  const [bookingDate, setBookingDate] = useState('2027-01-03')
  const [bookingTime, setBookingTime] = useState('11:00 AM WAT')
  const [bookingMode, setBookingMode] = useState<'Video' | 'Secure Chat'>('Video')
  const [bookingReason, setBookingReason] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState(false)

  useEffect(() => {
    if (emergencyOverridden) {
      setPillar('my-care')
      setCareTab('speak')
    }
  }, [emergencyOverridden])

  const handleGlobalEmergencyClick = () => {
    setPillar('my-care')
    setCareTab('speak')
    onTriggerEmergencyOverride()
  }

  const handleBookSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!bookingReason.trim()) return
    onBookAppointment({
      id: `APT-${Math.floor(300 + Math.random() * 600)}`,
      doctorName: 'Dr. Zainab Musa (Lead Clinician)',
      specialty: 'General Practice & Telehealth',
      date: bookingDate,
      time: bookingTime,
      mode: bookingMode,
      status: 'Upcoming',
      reason: bookingReason.trim(),
    })
    setBookingReason('')
    setBookingSuccess(true)
  }

  const personalizedArticles = HEALTH_ARTICLES.filter(
    (a) =>
      a.relatedCondition ||
      patient.chronicConditions.some((c) => c.toLowerCase().includes('blood pressure')),
  )

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
      {/* Patient Banner + Prominent Red Emergency Override Button */}
      <section className="no-print flex flex-col justify-between gap-4 rounded-3xl bg-[var(--brand-primary-dark)] p-6 text-white shadow-lg sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#fee4f3]">
            <span className="font-display font-semibold uppercase tracking-[0.14em]">
              Med Simplify Patient Portal
            </span>
            <span>·</span>
            <span>ID: {patient.id}</span>
            <span>·</span>
            <span>{patient.location}</span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            Welcome, {patient.fullName}
          </h1>
          <p className="mt-1 text-xs text-purple-100/90">
            Age {patient.age} · Blood Group: {patient.bloodGroup} · Allergies:{' '}
            {patient.allergies.length ? patient.allergies.join(', ') : 'None recorded'}
          </p>
        </div>

        <div className="flex flex-col items-stretch gap-2 sm:items-end">
          <a
            href={EMERGENCY_TEL_URI}
            onClick={handleGlobalEmergencyClick}
            className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[var(--emergency)] px-6 py-3.5 font-heading text-base font-extrabold text-white shadow-lg ring-2 ring-red-300/60 transition hover:bg-[var(--emergency-dark)]"
          >
            <PhoneCall className="h-5 w-5 animate-pulse" />
            <span>EMERGENCY · {EMERGENCY_PHONE}</span>
          </a>
          <button
            type="button"
            onClick={onSwitchToClinician}
            className="text-xs font-medium text-[#fee4f3] underline underline-offset-4 hover:text-white"
          >
            Switch to Clinician Handover View (Demo)
          </button>
        </div>
      </section>

      {/* 3 Core Portal Pillars: My Care | My Records | My Health */}
      <nav
        aria-label="Patient portal pillars"
        className="no-print mt-6 grid gap-3 sm:grid-cols-3"
      >
        {[
          {
            id: 'my-care' as const,
            label: 'My Care',
            sub: 'Speak to a Doctor, Appointments, Consultations & Follow-ups',
            icon: Stethoscope,
          },
          {
            id: 'my-records' as const,
            label: 'My Records',
            sub: 'Personal Health Record, Prescriptions, Lab Forms & Results',
            icon: ClipboardList,
          },
          {
            id: 'my-health' as const,
            label: 'My Health',
            sub: 'History-linked Health Education, Wellness & Health Scoop',
            icon: HeartPulse,
          },
        ].map((item) => {
          const active = pillar === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPillar(item.id)}
              className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-[var(--brand-primary)] bg-white shadow-sm ring-1 ring-[var(--brand-primary)]'
                  : 'border-slate-200 bg-white/70 hover:bg-white'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  active
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'bg-[var(--brand-tint)] text-[var(--brand-primary)]'
                }`}
              >
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-heading text-base font-bold text-slate-900">{item.label}</div>
                <div className="mt-0.5 text-xs text-slate-600">{item.sub}</div>
              </div>
            </button>
          )
        })}
      </nav>

      {/* MY CARE */}
      {pillar === 'my-care' && (
        <section className="no-print mt-6 space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            {[
              { id: 'speak' as const, label: 'Speak to a Doctor (Nasībī Intake)', icon: Stethoscope },
              {
                id: 'appointments' as const,
                label: `Upcoming Appointments (${appointments.filter((a) => a.status === 'Upcoming').length})`,
                icon: Calendar,
              },
              {
                id: 'consultations' as const,
                label: `Consultations & Follow-ups (${consultations.length})`,
                icon: Activity,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCareTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  careTab === tab.id
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          {careTab === 'speak' && (
            <NasibiIntakePanel
              patient={patient}
              emergencyOverridden={emergencyOverridden}
              emergencyRedFlags={emergencyRedFlags}
              externalIntakeConsent={intakeConsentVerified}
              externalIntakePatch={externalIntakePatch}
              externalHandover={externalHandover}
              onTriggerEmergencyOverride={onTriggerEmergencyOverride}
              onResetEmergencyOverride={onResetEmergencyOverride}
              onSubmitHandover={onSubmitHandover}
              onRecordConsent={onRecordConsent}
              onIntakeConsentChange={onIntakeConsentChange}
            />
          )}

          {careTab === 'appointments' && (
            <div className="grid gap-6 lg:grid-cols-5">
              <div className="space-y-3 lg:col-span-3">
                <h2 className="text-lg font-bold text-slate-900">Your Appointments</h2>
                {appointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-heading text-base font-bold text-slate-900">
                        {apt.doctorName}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          apt.status === 'Upcoming'
                            ? 'bg-[var(--brand-tint)] text-[var(--brand-primary)]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {apt.specialty} · {apt.date} at {apt.time} · {apt.mode}
                    </p>
                    <p className="mt-2 text-sm text-slate-700">{apt.reason}</p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleBookSubmit}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2"
              >
                <h3 className="font-heading text-base font-bold text-slate-900">
                  Book a Doctor Appointment
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Date</label>
                  <input
                    type="date"
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Preferred Time</label>
                  <select
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option>09:30 AM WAT</option>
                    <option>11:00 AM WAT</option>
                    <option>02:30 PM WAT</option>
                    <option>05:00 PM WAT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Mode</label>
                  <div className="mt-1 grid grid-cols-2 gap-2">
                    {(['Video', 'Secure Chat'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setBookingMode(m)}
                        className={`rounded-xl border py-2 text-xs font-semibold ${
                          bookingMode === m
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-tint)] text-[var(--brand-primary)]'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">
                    Reason for Visit
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={bookingReason}
                    onChange={(e) => setBookingReason(e.target.value)}
                    placeholder="Briefly describe what you'd like to discuss"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[var(--brand-primary)] py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
                >
                  Confirm Appointment
                </button>
                {bookingSuccess && (
                  <p className="text-xs font-semibold text-emerald-700">
                    Appointment scheduled—reminder enabled in My Care.
                  </p>
                )}
              </form>
            </div>
          )}

          {careTab === 'consultations' && (
            <div className="space-y-4">
              {followupReminders.length > 0 && (
                <div className="rounded-2xl border border-purple-200 bg-[var(--brand-tint)] p-5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[var(--brand-primary-dark)]">
                    <Bell className="h-4 w-4 text-[var(--brand-accent)]" />
                    <span>Step 11 · Clinician-Approved Follow-up Reminders (Nasībī)</span>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {followupReminders.map((rem) => (
                      <li
                        key={rem.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-2.5 text-xs shadow-xs"
                      >
                        <span className="font-semibold text-slate-900">{rem.label}</span>
                        <span className="rounded-full bg-[var(--brand-tint)] px-2.5 py-0.5 font-semibold text-[var(--brand-primary)]">
                          {rem.when}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {consultations.map((con) => (
                <div
                  key={con.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-[var(--brand-accent)]">
                        {con.id} · {con.date} · {con.channel}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">{con.chiefComplaint}</h3>
                    </div>
                    <span className="rounded-full bg-[var(--brand-tint)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary-dark)]">
                      {con.status}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">Clinician: {con.doctorName}</p>
                  {con.clinicianNotes && (
                    <p className="mt-3 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                      <strong>Clinician Assessment:</strong> {con.clinicianNotes}
                    </p>
                  )}
                  {con.referralStatus && (
                    <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-semibold text-amber-900">
                      Step 7 Hospital / Ambulance Coordination: {con.referralStatus}
                    </p>
                  )}
                  {con.approvedInstructions && con.approvedInstructions.length > 0 && (
                    <div className="mt-4">
                      <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Step 11 · Clinician-Approved Follow-up Instructions
                      </div>
                      <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                        {con.approvedInstructions.map((inst) => (
                          <li key={inst} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]" />
                            <span>{inst}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* MY RECORDS */}
      {pillar === 'my-records' && (
        <section className="no-print mt-6 space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            {[
              { id: 'history' as const, label: 'Personal Health Record & Consents', icon: FileText },
              {
                id: 'prescriptions' as const,
                label: `Prescriptions (${prescriptions.length})`,
                icon: Pill,
              },
              {
                id: 'labs' as const,
                label: `Lab Forms & Results (${labResults.length})`,
                icon: FlaskConical,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRecordsTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  recordsTab === tab.id
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          {recordsTab === 'history' && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-slate-900">Personal Health Summary</h2>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Full Name</dt>
                    <dd className="font-semibold text-slate-900">{patient.fullName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Age / Sex</dt>
                    <dd className="font-semibold text-slate-900">
                      {patient.age} · {patient.sex}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Blood Group</dt>
                    <dd className="font-semibold text-slate-900">{patient.bloodGroup}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Phone</dt>
                    <dd className="font-semibold text-slate-900">{patient.phone}</dd>
                  </div>
                </dl>

                <div className="border-t border-slate-100 pt-3 text-xs">
                  <div className="font-bold text-slate-700">Known Allergies</div>
                  <p className="mt-1 text-slate-600">
                    {patient.allergies.length ? patient.allergies.join(', ') : 'None recorded'}
                  </p>
                </div>
                <div className="text-xs">
                  <div className="font-bold text-slate-700">Medical History</div>
                  <p className="mt-1 text-slate-600">
                    {patient.chronicConditions.length
                      ? patient.chronicConditions.join(', ')
                      : 'None recorded'}
                  </p>
                </div>
                <div className="text-xs">
                  <div className="font-bold text-slate-700">Current Medications</div>
                  <p className="mt-1 text-slate-600">
                    {patient.currentMedications.length
                      ? patient.currentMedications.join(', ')
                      : 'None recorded'}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[var(--brand-accent)]" />
                  <h2 className="text-lg font-bold text-slate-900">Consent Audit Trail</h2>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Every step where you granted explicit consent is recorded here.
                </p>
                <ul className="mt-4 space-y-3">
                  {patient.consents.map((c) => (
                    <li key={c.id} className="rounded-xl bg-slate-50 p-3 text-xs">
                      <div className="flex items-center justify-between font-semibold text-slate-900">
                        <span>{c.step}</span>
                        <span className="text-[11px] font-normal text-slate-500">{c.grantedAt}</span>
                      </div>
                      <p className="mt-1 text-slate-600">{c.description}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {recordsTab === 'prescriptions' && (
            <div className="space-y-4">
              {prescriptions.map((rx) => (
                <div
                  key={rx.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-[var(--brand-accent)]">
                        {rx.id} · Issued {rx.date} by {rx.doctorName}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">{rx.diagnosisNote}</h3>
                    </div>
                    <span className="rounded-full bg-[var(--brand-tint)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                      {rx.fulfillmentStatus}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {rx.medications.map((med) => (
                      <div key={med.name} className="rounded-xl bg-slate-50 p-3.5 text-xs">
                        <div className="font-bold text-slate-900">
                          {med.name} — {med.dosage}
                        </div>
                        <div className="mt-0.5 text-slate-600">
                          {med.frequency} · Duration: {med.duration}
                        </div>
                        <div className="mt-1 text-slate-700">{med.instructions}</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
                    <div>
                      <div className="font-semibold text-slate-800">{rx.pharmacyPartner}</div>
                      {rx.estimatedCostNgn && (
                        <div className="text-slate-500">
                          Estimated fulfillment: ₦{rx.estimatedCostNgn.toLocaleString()} (subject to
                          location & availability)
                        </div>
                      )}
                    </div>
                    {rx.fulfillmentStatus !== 'Out for Delivery' &&
                      rx.fulfillmentStatus !== 'Delivered' && (
                        <button
                          type="button"
                          onClick={() => onRequestPharmacyDelivery(rx.id)}
                          className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
                        >
                          <Truck className="h-3.5 w-3.5" />
                          <span>Arrange Licensed Pharmacy Delivery</span>
                        </button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {recordsTab === 'labs' && (
            <div className="space-y-6">
              {/* Step 3 Printable Lab Request Forms */}
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">
                  Investigation Request Forms (Download / Print)
                </h2>
                {labRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-[var(--brand-accent)]">
                          {req.id} · {req.date} · {req.doctorName}
                        </span>
                        <h3 className="text-base font-bold text-slate-900">
                          {req.tests.join(' + ')}
                        </h3>
                      </div>
                      <span className="rounded-full bg-[var(--brand-tint)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
                        {req.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">
                      Partner Lab: <strong>{req.partnerLab}</strong> ({req.collectionMode})
                    </p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
                      <label className="flex cursor-pointer items-center gap-2 text-slate-700">
                        <input
                          type="checkbox"
                          checked={req.labSharingConsent}
                          onChange={() => onToggleLabConsent(req.id)}
                          className="h-4 w-4 accent-[var(--brand-primary)]"
                        />
                        <span>
                          Consent granted for partner lab to share results securely with Med Simplify
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setPrintableLab(req)
                          setTimeout(() => window.print(), 120)
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--brand-primary)] px-3.5 py-2 font-semibold text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Print Investigation Form</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Step 4 Lab Results */}
              <div className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">Laboratory Results</h2>
                {labResults.map((res) => (
                  <div
                    key={res.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-slate-500">
                          {res.date} · {res.labName}
                        </span>
                        <h3 className="text-lg font-bold text-slate-900">{res.testName}</h3>
                      </div>
                      {res.doctorReviewed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Doctor Reviewed
                        </span>
                      )}
                    </div>
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-2 pr-4">Parameter</th>
                            <th className="py-2 pr-4">Result</th>
                            <th className="py-2 pr-4">Reference Range</th>
                            <th className="py-2">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {res.values.map((v) => (
                            <tr key={v.parameter}>
                              <td className="py-2.5 pr-4 font-semibold text-slate-800">
                                {v.parameter}
                              </td>
                              <td className="py-2.5 pr-4 font-bold text-slate-900">{v.result}</td>
                              <td className="py-2.5 pr-4 text-slate-500">{v.reference}</td>
                              <td className="py-2.5">
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                    v.flag === 'Attention'
                                      ? 'bg-amber-100 text-amber-900'
                                      : 'bg-emerald-50 text-emerald-700'
                                  }`}
                                >
                                  {v.flag ?? 'Normal'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="mt-4 rounded-xl bg-[var(--brand-tint)] p-3.5 text-xs text-[var(--brand-primary-dark)]">
                      <strong>Clinician Review:</strong> {res.doctorComment}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* MY HEALTH */}
      {pillar === 'my-health' && (
        <section className="no-print mt-6 space-y-8">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Recommended for Your Health Profile
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Health education matched to your recorded history (
              {patient.chronicConditions.length
                ? patient.chronicConditions.join(', ')
                : 'General Wellness'}
              ).
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {personalizedArticles.map((art) => (
                <div
                  key={art.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <span className="rounded-full bg-[var(--brand-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-primary)]">
                    {art.category}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{art.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{art.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <Newspaper className="h-5 w-5 text-[var(--brand-primary)]" />
              <h2 className="text-xl font-bold text-slate-900">The Health Scoop</h2>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {HEALTH_SCOOP_ITEMS.slice(0, 2).map((scoop) => (
                <div
                  key={scoop.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                    {scoop.tag}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{scoop.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{scoop.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Printable Investigation Request Sheet (Step 3) */}
      {printableLab && (
        <div className="print-only hidden rounded-xl border border-slate-400 bg-white p-8 text-slate-900">
          <h1 className="text-2xl font-bold">MED SIMPLIFY — INVESTIGATION REQUEST FORM</h1>
          <p className="mt-1 text-xs">
            Request ID: {printableLab.id} · Date: {printableLab.date} · Ordering Clinician:{' '}
            {printableLab.doctorName}
          </p>
          <hr className="my-4" />
          <p className="text-sm">
            <strong>Patient:</strong> {printableLab.patientName} (Age {printableLab.patientAge})
          </p>
          <p className="mt-2 text-sm">
            <strong>Requested Investigations:</strong> {printableLab.tests.join(', ')}
          </p>
          <p className="mt-2 text-sm">
            <strong>Clinical Indication:</strong> {printableLab.clinicalIndication}
          </p>
          <p className="mt-2 text-sm">
            <strong>Partner Laboratory:</strong> {printableLab.partnerLab} ({printableLab.collectionMode})
          </p>
          <p className="mt-6 text-xs text-slate-600">
            Patient lab-sharing consent verified: {printableLab.labSharingConsent ? 'YES' : 'NO'}.
            Emergency Direct Line: {EMERGENCY_PHONE}.
          </p>
        </div>
      )}
    </main>
  )
}
