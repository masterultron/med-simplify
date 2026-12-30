import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  PhoneCall,
  Send,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { EMERGENCY_PHONE, EMERGENCY_TEL_URI } from '../data/medSimplifyData'
import type { HandoverSummary, PatientProfile } from '../types/medSimplify'
import type { IntakeFormPatch } from '../utils/nasibiBridge'
import { buildClinicianHandover, evaluateNasibiGuardrail } from '../utils/nasibiClinical'

interface NasibiIntakePanelProps {
  patient: PatientProfile
  emergencyOverridden: boolean
  emergencyRedFlags?: string[]
  externalIntakeConsent?: boolean
  externalIntakePatch?: IntakeFormPatch | null
  externalHandover?: HandoverSummary | null
  onTriggerEmergencyOverride: (flags?: string[]) => void
  onResetEmergencyOverride: () => void
  onSubmitHandover: (handover: HandoverSummary, channel: 'Secure Chat' | 'Video Consultation') => void
  onRecordConsent: (step: string, description: string) => void
  onIntakeConsentChange?: (consented: boolean) => void
}

interface ChatMessage {
  id: string
  role: 'nasibi' | 'patient'
  text: string
  flag?: 'emergency' | 'guardrail'
}

export function NasibiIntakePanel({
  patient,
  emergencyOverridden,
  emergencyRedFlags = [],
  externalIntakeConsent = false,
  externalIntakePatch = null,
  externalHandover = null,
  onTriggerEmergencyOverride,
  onResetEmergencyOverride,
  onSubmitHandover,
  onRecordConsent,
  onIntakeConsentChange,
}: NasibiIntakePanelProps) {
  const [intakeConsent, setIntakeConsent] = useState(externalIntakeConsent)
  const [consentRecorded, setConsentRecorded] = useState(externalIntakeConsent)
  const [pc, setPc] = useState('')
  const [hpc, setHpc] = useState('')
  const [medHistory, setMedHistory] = useState(
    [
      patient.chronicConditions.length ? `Conditions: ${patient.chronicConditions.join(', ')}` : '',
      patient.allergies.length ? `Allergies: ${patient.allergies.join(', ')}` : '',
      patient.currentMedications.length
        ? `Current meds: ${patient.currentMedications.join(', ')}`
        : '',
    ]
      .filter(Boolean)
      .join('. '),
  )
  const [ros, setRos] = useState('')
  const [channel, setChannel] = useState<'Secure Chat' | 'Video Consultation'>('Video Consultation')
  const [submittedHandover, setSubmittedHandover] = useState<HandoverSummary | null>(externalHandover)

  useEffect(() => {
    if (externalIntakeConsent && !intakeConsent) {
      setIntakeConsent(true)
      setConsentRecorded(true)
    }
  }, [externalIntakeConsent, intakeConsent])

  useEffect(() => {
    if (!externalIntakePatch) return
    if (externalIntakePatch.presentingComplaint !== undefined) {
      setPc(externalIntakePatch.presentingComplaint)
    }
    if (externalIntakePatch.historyOfPresentingComplaint !== undefined) {
      setHpc(externalIntakePatch.historyOfPresentingComplaint)
    }
    if (externalIntakePatch.medicalHistory !== undefined) {
      setMedHistory(externalIntakePatch.medicalHistory)
    }
    if (externalIntakePatch.reviewOfSystems !== undefined) {
      setRos(externalIntakePatch.reviewOfSystems)
    }
  }, [externalIntakePatch])

  useEffect(() => {
    if (externalHandover) {
      setSubmittedHandover(externalHandover)
    }
  }, [externalHandover])

  const [chatInput, setChatInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'nasibi',
      text: `Hello ${patient.fullName.split(' ')[0]}, I am Nasībī—Med Simplify's clinical intake assistant. I help organize your symptom history for your doctor. I do not diagnose, triage emergencies, or prescribe medication. For urgent warning signs, press the red EMERGENCY button to dial ${EMERGENCY_PHONE}.`,
    },
  ])

  const handleConfirmIntakeConsent = () => {
    setIntakeConsent(true)
    onIntakeConsentChange?.(true)
    if (!consentRecorded) {
      onRecordConsent(
        'Step 2 — Nasībī AI Clinical Intake',
        'Consented to AI-guided structured history collection (PC, HPC, Medical History, ROS) for clinician handover.',
      )
      setConsentRecorded(true)
    }
  }

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim()) return

    const userText = chatInput.trim()
    const evalResult = evaluateNasibiGuardrail(userText)

    setMessages((prev) => [
      ...prev,
      { id: `p-${Date.now()}`, role: 'patient', text: userText },
      {
        id: `n-${Date.now() + 1}`,
        role: 'nasibi',
        text: evalResult.response,
        flag:
          evalResult.category === 'emergency_red_flag'
            ? 'emergency'
            : !evalResult.allowed
              ? 'guardrail'
              : undefined,
      },
    ])

    if (evalResult.category === 'emergency_red_flag') {
      onTriggerEmergencyOverride(evalResult.redFlags)
    }
    setChatInput('')
  }

  const handleSubmitStructuredIntake = (e: React.FormEvent) => {
    e.preventDefault()
    if (!pc.trim() || !hpc.trim()) return

    const handover = buildClinicianHandover({
      patientName: patient.fullName,
      patientAge: patient.age,
      consentVerified: intakeConsent,
      presentingComplaint: pc,
      historyOfPresentingComplaint: hpc,
      medicalHistory: medHistory,
      reviewOfSystems: ros,
    })

    setSubmittedHandover(handover)
    onSubmitHandover(handover, channel)
    if (handover.redFlagsDetected.length > 0) {
      onTriggerEmergencyOverride(handover.redFlagsDetected)
    }
  }

  if (emergencyOverridden) {
    return (
      <div className="rounded-3xl border-2 border-red-600 bg-red-50 p-6 shadow-lg sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--emergency)] text-white">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-red-700">
                Conversation Overridden · Emergency Pathway Active
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-red-950">
                Call Emergency Direct Line Immediately
              </h3>
              <p className="mt-2 max-w-xl text-sm text-red-900">
                The AI conversation has been paused so you can reach urgent help immediately. Tap
                below to open your phone dialer prefilled with{' '}
                <strong>{EMERGENCY_PHONE}</strong>.
              </p>
              {emergencyRedFlags.length > 0 && (
                <p className="mt-2 text-xs font-semibold text-red-800">
                  Detected warning signs: {emergencyRedFlags.join(', ')}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a
            href={EMERGENCY_TEL_URI}
            className="inline-flex items-center gap-2.5 rounded-2xl bg-[var(--emergency)] px-7 py-4 font-heading text-lg font-extrabold text-white shadow-md transition hover:bg-[var(--emergency-dark)]"
          >
            <PhoneCall className="h-5 w-5 animate-pulse" />
            <span>DIAL {EMERGENCY_PHONE} NOW</span>
          </a>
          <button
            type="button"
            onClick={onResetEmergencyOverride}
            className="rounded-xl border border-red-300 bg-white px-4 py-2.5 text-xs font-semibold text-red-900 transition hover:bg-red-100"
          >
            Not an emergency — return to consultation intake
          </button>
        </div>

        <p className="mt-5 rounded-xl bg-white/80 p-3.5 text-xs text-red-900">
          <strong>Hospital & Ambulance Coordination (Step 7):</strong> When emergency transport is
          needed, Med Simplify coordinates with partner hospitals and participating ambulance
          providers—including Bistit Hospital’s ambulance service in Katsina, subject to availability
          and clinical suitability.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header + Red Emergency Override inside Speak to a Doctor */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-tint)] px-3 py-1 text-xs font-semibold text-[var(--brand-primary)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            Nasībī Clinical Intake (Steps 2–5 & 7)
          </div>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            Prepare Your Structured Handover for a Med Simplify Doctor
          </h3>
          <p className="text-xs text-slate-600">
            Experiencing chest pain, breathing difficulty, fainting, or severe bleeding? Override
            this conversation immediately.
          </p>
        </div>
        <a
          href={EMERGENCY_TEL_URI}
          onClick={() => onTriggerEmergencyOverride()}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[var(--emergency)] px-5 py-3.5 font-heading text-sm font-extrabold text-white shadow-md transition hover:bg-[var(--emergency-dark)]"
        >
          <PhoneCall className="h-4 w-4" />
          <span>EMERGENCY · {EMERGENCY_PHONE}</span>
        </a>
      </div>

      {/* Step Consent Gate */}
      {!intakeConsent ? (
        <div className="rounded-2xl border border-purple-200 bg-[var(--brand-tint)] p-6">
          <h4 className="font-heading text-base font-bold text-[var(--brand-primary-dark)]">
            Consent Checkpoint Before Intake (Guardrail)
          </h4>
          <p className="mt-2 text-sm text-slate-700">
            Before starting, please confirm that you consent to Nasībī collecting your Presenting
            Complaint (PC), History of Presenting Complaint (HPC), Medical History, and Review of
            Systems (ROS) solely to generate a structured <strong>Clinician Handover</strong>. Your
            doctor will perform safety screening, triage, clinical assessment, and management.
          </p>
          <button
            type="button"
            onClick={handleConfirmIntakeConsent}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>I Consent — Start Structured Intake</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Structured Intake Form (Steps 2-5 -> Step 7 Handover) */}
          <form
            onSubmit={handleSubmitStructuredIntake}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="font-heading text-base font-bold text-slate-900">
                Structured Clinical History
              </h4>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                Consent Verified
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Step 2 · Presenting Complaint (PC) *
              </label>
              <input
                required
                type="text"
                value={pc}
                onChange={(e) => setPc(e.target.value)}
                placeholder="What brought you to seek healthcare today? (e.g., 3-day fever & body aches)"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Step 3 · History of Presenting Complaint (HPC) *
              </label>
              <textarea
                required
                rows={3}
                value={hpc}
                onChange={(e) => setHpc(e.target.value)}
                placeholder="When did it start, severity (1–10), what makes it better/worse, and anything tried so far?"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Step 4 · Relevant Medical, Surgical, Medication, Allergy & Family History
              </label>
              <textarea
                rows={2}
                value={medHistory}
                onChange={(e) => setMedHistory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Step 5 · Review of Systems (ROS)
              </label>
              <input
                type="text"
                value={ros}
                onChange={(e) => setRos(e.target.value)}
                placeholder="Any fever, cough, headache, nausea, rash, urinary symptoms, or dizziness?"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Preferred Consultation Channel (Step 2 Telehealth)
              </label>
              <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                {(['Video Consultation', 'Secure Chat'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setChannel(opt)}
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      channel === opt
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-tint)] text-[var(--brand-primary-dark)]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Generate Step 7 Clinician Handover & Request Doctor</span>
            </button>

            {submittedHandover && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
                <div className="font-bold">
                  Handover {submittedHandover.id} Sent to Clinician Queue
                </div>
                <p className="mt-1">
                  Status: <strong>{submittedHandover.triageStatus}</strong>. Your consultation
                  request now appears under <strong>Consultations</strong> and in the Clinician
                  Handover view.
                </p>
              </div>
            )}
          </form>

          {/* Guardrailed Nasībī Conversation Box */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h4 className="font-heading text-sm font-bold text-slate-900">
                    Ask Nasībī (Guardrailed)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    History & intake help only · Never diagnoses or prescribes
                  </p>
                </div>
              </div>

              <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto pr-1 text-xs">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-xl p-3 leading-relaxed ${
                      msg.role === 'patient'
                        ? 'ml-6 bg-[var(--brand-primary)] text-white'
                        : msg.flag === 'emergency'
                          ? 'mr-3 border border-red-300 bg-red-50 text-red-900'
                          : msg.flag === 'guardrail'
                            ? 'mr-3 border border-amber-300 bg-amber-50 text-amber-950'
                            : 'mr-3 bg-slate-100 text-slate-800'
                    }`}
                  >
                    {msg.flag && (
                      <div className="mb-1 flex items-center gap-1 font-bold uppercase tracking-wide text-[10px]">
                        <AlertTriangle className="h-3 w-3" />
                        {msg.flag === 'emergency' ? 'Emergency Red Flag' : 'Clinical Guardrail'}
                      </div>
                    )}
                    {msg.text}
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSendChat} className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a question or test guardrails..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[var(--brand-primary)] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[var(--brand-primary)] p-2.5 text-white transition hover:bg-[var(--brand-primary-dark)]"
                aria-label="Send message to Nasībī"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
