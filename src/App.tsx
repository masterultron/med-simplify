import { useCallback, useEffect, useState } from 'react'
import { LogOut, Menu, PhoneCall, ShieldCheck, UserCircle2, X } from 'lucide-react'
import { AuthModal } from './components/AuthModal'
import { BrandMark } from './components/BrandMark'
import { ClinicianView } from './components/ClinicianView'
import { NasibiEmbedBridge } from './components/NasibiEmbedBridge'
import { PatientPortal } from './components/PatientPortal'
import { PublicSite } from './components/PublicSite'
import { TermsConsentModal } from './components/TermsConsentModal'
import {
  DEMO_PATIENT,
  EMERGENCY_PHONE,
  EMERGENCY_TEL_URI,
  INITIAL_APPOINTMENTS,
  INITIAL_CONSULTATIONS,
  INITIAL_HANDOVERS,
  INITIAL_LAB_REQUESTS,
  INITIAL_LAB_RESULTS,
  INITIAL_PRESCRIPTIONS,
} from './data/medSimplifyData'
import type {
  Appointment,
  Consultation,
  HandoverSummary,
  LabRequest,
  LabResult,
  PatientProfile,
  Prescription,
  PublicSection,
} from './types/medSimplify'
import {
  applyIntakeFieldUpdate,
  CONSENT_CHECKPOINT_META,
  type ConsentCheckpoint,
  type FollowupReminder,
  type IntakeFormPatch,
  type NasibiAction,
} from './utils/nasibiBridge'
import { buildClinicianHandover } from './utils/nasibiClinical'

const STORAGE_KEY = 'med-simplify-demo-state-v1'

const PUBLIC_NAV: { id: PublicSection; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'telehealth', label: 'Telehealth' },
  { id: 'explore', label: 'Explore Health' },
  { id: 'scoop', label: 'Health Scoop' },
  { id: 'learning', label: 'Learning Centre' },
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'contact', label: 'Contact' },
]

interface PersistedState {
  patient: PatientProfile | null
  appointments: Appointment[]
  consultations: Consultation[]
  handovers: HandoverSummary[]
  prescriptions: Prescription[]
  labRequests: LabRequest[]
  labResults: LabResult[]
  followupReminders?: FollowupReminder[]
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState
      return {
        ...parsed,
        followupReminders: parsed.followupReminders ?? [],
      }
    }
  } catch {
    // Ignore storage read errors and fall back to defaults
  }
  return {
    patient: null,
    appointments: INITIAL_APPOINTMENTS,
    consultations: INITIAL_CONSULTATIONS,
    handovers: INITIAL_HANDOVERS,
    prescriptions: INITIAL_PRESCRIPTIONS,
    labRequests: INITIAL_LAB_REQUESTS,
    labResults: INITIAL_LAB_RESULTS,
    followupReminders: [],
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(() => loadState())
  const [viewMode, setViewMode] = useState<'public' | 'portal' | 'clinician'>(() =>
    state.patient ? 'portal' : 'public',
  )
  const [publicSection, setPublicSection] = useState<PublicSection>('home')
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin')
  const [termsOpen, setTermsOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Live Nasībī embed & action bridge state
  const [emergencyOverridden, setEmergencyOverridden] = useState(false)
  const [emergencyRedFlags, setEmergencyRedFlags] = useState<string[]>([])
  const [publicEmergencyFlags, setPublicEmergencyFlags] = useState<string[] | null>(null)
  const [pendingConsent, setPendingConsent] = useState<ConsentCheckpoint | null>(null)
  const [intakeConsentVerified, setIntakeConsentVerified] = useState(false)
  const [intakeDraft, setIntakeDraft] = useState({
    presentingComplaint: '',
    historyOfPresentingComplaint: '',
    medicalHistory: '',
    reviewOfSystems: '',
  })
  const [externalIntakePatch, setExternalIntakePatch] = useState<IntakeFormPatch | null>(null)
  const [externalHandover, setExternalHandover] = useState<HandoverSummary | null>(null)
  const [bridgeNotice, setBridgeNotice] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

  const openAuth = (mode: 'signin' | 'signup') => {
    setAuthMode(mode)
    setAuthModalOpen(true)
  }

  const handleDemoSignIn = () => {
    setState((prev) => ({
      ...prev,
      patient: prev.patient ?? DEMO_PATIENT,
    }))
    setViewMode('portal')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleRegister = (profile: PatientProfile) => {
    setState((prev) => ({
      ...prev,
      patient: profile,
    }))
    setViewMode('portal')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSignOut = () => {
    setState((prev) => ({ ...prev, patient: null }))
    setViewMode('public')
    setPublicSection('home')
  }

  const handleRecordConsent = useCallback((step: string, description: string) => {
    setState((prev) => {
      if (!prev.patient) return prev
      const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
      return {
        ...prev,
        patient: {
          ...prev.patient,
          consents: [
            { id: `c-${Date.now()}`, step, description, grantedAt: now },
            ...prev.patient.consents,
          ],
        },
      }
    })
  }, [])

  const handleSubmitHandover = useCallback(
    (handover: HandoverSummary, channel: 'Secure Chat' | 'Video Consultation') => {
      const newConsultation: Consultation = {
        id: `CON-${Math.floor(400 + Math.random() * 500)}`,
        date: new Date().toISOString().slice(0, 10),
        doctorName: 'Dr. Zainab Musa (Assigned Clinician)',
        chiefComplaint: handover.presentingComplaint,
        channel,
        status: 'Awaiting Clinician Review',
        handoverId: handover.id,
      }
      setState((prev) => ({
        ...prev,
        handovers: [handover, ...prev.handovers],
        consultations: [newConsultation, ...prev.consultations],
      }))
    },
    [],
  )

  const handleTriggerEmergency = useCallback(
    (flags?: string[]) => {
      const nextFlags = flags ?? []
      setEmergencyRedFlags(nextFlags)
      setEmergencyOverridden(true)
      if (state.patient) {
        setViewMode('portal')
      } else {
        setPublicEmergencyFlags(nextFlags)
      }
    },
    [state.patient],
  )

  const handleApproveConsentCheckpoint = useCallback(
    (checkpoint: ConsentCheckpoint) => {
      const meta = CONSENT_CHECKPOINT_META[checkpoint]
      handleRecordConsent(meta.step, meta.description)
      if (checkpoint === 'intake') {
        setIntakeConsentVerified(true)
      }
      setPendingConsent(null)
      setBridgeNotice(`Recorded consent checkpoint: ${meta.step}`)
    },
    [handleRecordConsent],
  )

  const handleNasibiActions = useCallback(
    (actions: NasibiAction[]) => {
      for (const action of actions) {
        switch (action.tool) {
          case 'trigger_emergency': {
            handleTriggerEmergency(action.args.redFlags)
            break
          }

          case 'request_consent': {
            setPendingConsent(action.args.checkpoint)
            break
          }

          case 'update_intake_field': {
            if (action.args.step >= 2 && !intakeConsentVerified) {
              setPendingConsent('intake')
              setBridgeNotice('Consent is required before Nasībī updates clinical intake fields.')
              break
            }
            setIntakeDraft((prev) => {
              const patch = applyIntakeFieldUpdate(prev, action.args)
              if (Object.keys(patch).length > 0) {
                setExternalIntakePatch({ ...patch })
                setBridgeNotice(`Nasībī updated intake field: ${action.args.field}`)
                return { ...prev, ...patch }
              }
              return prev
            })
            break
          }

          case 'generate_handover': {
            if (!intakeConsentVerified) {
              setPendingConsent('intake')
              setBridgeNotice('Please confirm intake consent before generating a Clinician Handover.')
              break
            }
            const activePatient = state.patient ?? DEMO_PATIENT
            const handover = buildClinicianHandover({
              patientName: activePatient.fullName,
              patientAge: activePatient.age,
              consentVerified: true,
              presentingComplaint: action.args.presentingComplaint,
              historyOfPresentingComplaint: action.args.historyOfPresentingComplaint,
              medicalHistory: action.args.medicalHistory ?? intakeDraft.medicalHistory,
              reviewOfSystems: action.args.reviewOfSystems ?? intakeDraft.reviewOfSystems,
            })
            const mergedFlags = Array.from(
              new Set([...handover.redFlagsDetected, ...action.args.redFlagsDetected]),
            )
            const finalHandover: HandoverSummary = {
              ...handover,
              redFlagsDetected: mergedFlags,
              triageStatus: mergedFlags.length > 0 ? 'Emergency Escalated' : handover.triageStatus,
            }
            setExternalHandover(finalHandover)
            handleSubmitHandover(finalHandover, 'Video Consultation')
            if (state.patient) {
              setViewMode('portal')
            }
            if (mergedFlags.length > 0) {
              handleTriggerEmergency(mergedFlags)
            }
            setBridgeNotice(`Clinician Handover ${finalHandover.id} queued for clinician review.`)
            break
          }

          case 'set_followup_reminder': {
            const reminder: FollowupReminder = {
              id: `REM-${Date.now()}-${Math.floor(Math.random() * 100)}`,
              label: action.args.label,
              when: action.args.when ?? 'As scheduled by clinician',
              clinicianApproved: true,
              createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
            }
            setState((prev) => ({
              ...prev,
              followupReminders: [reminder, ...(prev.followupReminders ?? [])],
            }))
            setBridgeNotice(`Clinician-approved reminder saved: ${reminder.label}`)
            break
          }
        }
      }
    },
    [
      handleSubmitHandover,
      handleTriggerEmergency,
      intakeConsentVerified,
      intakeDraft.medicalHistory,
      intakeDraft.reviewOfSystems,
      state.patient,
    ],
  )

  const handleBookAppointment = (apt: Appointment) => {
    setState((prev) => ({
      ...prev,
      appointments: [apt, ...prev.appointments],
    }))
  }

  const handleRequestPharmacyDelivery = (rxId: string) => {
    handleRecordConsent(
      'Step 6 — Licensed Pharmacy Fulfillment & Delivery',
      `Authorized partner pharmacy to confirm availability and arrange delivery for ${rxId}.`,
    )
    setState((prev) => ({
      ...prev,
      prescriptions: prev.prescriptions.map((rx) =>
        rx.id === rxId ? { ...rx, fulfillmentStatus: 'Out for Delivery' } : rx,
      ),
    }))
  }

  const handleToggleLabConsent = (reqId: string) => {
    setState((prev) => ({
      ...prev,
      labRequests: prev.labRequests.map((req) =>
        req.id === reqId ? { ...req, labSharingConsent: !req.labSharingConsent } : req,
      ),
    }))
  }

  const handleCompleteClinicianReview = (payload: {
    handoverId: string
    triageStatus: HandoverSummary['triageStatus']
    assessment: string
    plan: string
    issueLabTests?: string
    issuePrescription?: string
    coordinateHospitalReferral: boolean
  }) => {
    const today = new Date().toISOString().slice(0, 10)
    setState((prev) => {
      const targetHandover = prev.handovers.find((h) => h.id === payload.handoverId)
      const updatedHandovers = prev.handovers.map((h) =>
        h.id === payload.handoverId
          ? {
              ...h,
              triageStatus: payload.triageStatus,
              clinicianAssessment: payload.assessment,
              clinicianPlan: payload.plan,
            }
          : h,
      )

      const updatedConsultations = prev.consultations.map((c) =>
        c.handoverId === payload.handoverId
          ? {
              ...c,
              status: 'Completed' as const,
              clinicianNotes: payload.assessment,
              approvedInstructions: [payload.plan],
              referralStatus: payload.coordinateHospitalReferral
                ? 'Hospital referral letter prepared; coordinating partner hospital & Bistit Hospital ambulance (Katsina) subject to availability.'
                : c.referralStatus,
            }
          : c,
      )

      const updatedLabRequests = payload.issueLabTests
        ? [
            {
              id: `LAB-REQ-${Math.floor(500 + Math.random() * 400)}`,
              date: today,
              doctorName: 'Dr. Zainab Musa',
              patientName: targetHandover?.patientName ?? prev.patient?.fullName ?? 'Patient',
              patientAge: targetHandover?.patientAge ?? prev.patient?.age ?? 30,
              tests: payload.issueLabTests.split(',').map((t) => t.trim()).filter(Boolean),
              clinicalIndication: payload.assessment,
              partnerLab: 'Katsina Diagnostics & Partner Lab (Accredited)',
              collectionMode: 'Facility Visit' as const,
              labSharingConsent: true,
              status: 'Request Issued (Printable)' as const,
            },
            ...prev.labRequests,
          ]
        : prev.labRequests

      const updatedPrescriptions = payload.issuePrescription
        ? [
            {
              id: `RX-${Math.floor(600 + Math.random() * 300)}`,
              date: today,
              doctorName: 'Dr. Zainab Musa',
              diagnosisNote: payload.assessment,
              medications: [
                {
                  name: payload.issuePrescription,
                  dosage: 'As directed by clinician',
                  frequency: 'Per clinical plan',
                  duration: 'Complete prescribed course',
                  instructions: payload.plan,
                },
              ],
              pharmacyPartner: 'Med Simplify Partner Pharmacy — Katsina Central (Licensed)',
              fulfillmentStatus: 'Issued' as const,
            },
            ...prev.prescriptions,
          ]
        : prev.prescriptions

      return {
        ...prev,
        handovers: updatedHandovers,
        consultations: updatedConsultations,
        labRequests: updatedLabRequests,
        prescriptions: updatedPrescriptions,
      }
    })
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-bg)] text-[var(--ink)]">
      {/* Top Navigation */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => {
              setViewMode('public')
              setPublicSection('home')
              setMobileMenuOpen(false)
            }}
            className="text-left focus:outline-none"
          >
            <BrandMark />
          </button>

          {/* Desktop Public Nav */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {PUBLIC_NAV.map((item) => {
              const active = viewMode === 'public' && publicSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setViewMode('public')
                    setPublicSection(item.id)
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[var(--brand-tint)] text-[var(--brand-primary-dark)]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {state.patient ? (
              <>
                <button
                  type="button"
                  onClick={() => setViewMode('portal')}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    viewMode === 'portal'
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'border border-[var(--brand-primary)] text-[var(--brand-primary)] hover:bg-[var(--brand-tint)]'
                  }`}
                >
                  <UserCircle2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Patient Portal</span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuth('signin')}
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => openAuth('signup')}
                  className="rounded-xl bg-[var(--brand-primary)] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
                >
                  Sign Up
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {PUBLIC_NAV.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setViewMode('public')
                    setPublicSection(item.id)
                    setMobileMenuOpen(false)
                  }}
                  className={`rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                    viewMode === 'public' && publicSection === item.id
                      ? 'bg-[var(--brand-tint)] text-[var(--brand-primary-dark)]'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <div className="flex-1">
        {viewMode === 'public' && (
          <PublicSite
            activeSection={publicSection}
            onNavigate={(sec) => {
              setPublicSection(sec)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            onOpenAuth={openAuth}
            onOpenTerms={() => setTermsOpen(true)}
          />
        )}

        {viewMode === 'portal' && state.patient && (
          <PatientPortal
            patient={state.patient}
            appointments={state.appointments}
            consultations={state.consultations}
            prescriptions={state.prescriptions}
            labRequests={state.labRequests}
            labResults={state.labResults}
            followupReminders={state.followupReminders ?? []}
            emergencyOverridden={emergencyOverridden}
            emergencyRedFlags={emergencyRedFlags}
            intakeConsentVerified={intakeConsentVerified}
            externalIntakePatch={externalIntakePatch}
            externalHandover={externalHandover}
            onTriggerEmergencyOverride={handleTriggerEmergency}
            onResetEmergencyOverride={() => {
              setEmergencyOverridden(false)
              setEmergencyRedFlags([])
            }}
            onIntakeConsentChange={setIntakeConsentVerified}
            onSubmitHandover={handleSubmitHandover}
            onBookAppointment={handleBookAppointment}
            onRequestPharmacyDelivery={handleRequestPharmacyDelivery}
            onToggleLabConsent={handleToggleLabConsent}
            onRecordConsent={handleRecordConsent}
            onSwitchToClinician={() => {
              setViewMode('clinician')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}

        {viewMode === 'clinician' && (
          <ClinicianView
            handovers={state.handovers}
            onCompleteClinicianReview={handleCompleteClinicianReview}
            onBackToPatient={() => {
              setViewMode(state.patient ? 'portal' : 'public')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
          />
        )}
      </div>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="space-y-2">
            <BrandMark />
            <p className="max-w-md text-xs text-slate-600">
              One point of access. The right care, guided by healthcare professionals. Explicit
              consent at every step.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <a
              href={EMERGENCY_TEL_URI}
              className="inline-flex items-center gap-1.5 font-bold text-[var(--emergency)] hover:underline"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              Emergency: {EMERGENCY_PHONE}
            </a>
            <button
              type="button"
              onClick={() => setTermsOpen(true)}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-[var(--brand-primary)]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Terms & Consent Policy
            </button>
            <a
              href="https://mi-portafolior.netlify.app"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[var(--brand-primary)] hover:underline"
            >
              Built by TheAbdul
            </a>
          </div>
        </div>
      </footer>

      <AuthModal
        open={authModalOpen}
        initialMode={authMode}
        onClose={() => setAuthModalOpen(false)}
        onDemoSignIn={handleDemoSignIn}
        onRegister={handleRegister}
        onOpenTerms={() => setTermsOpen(true)}
      />

      <TermsConsentModal open={termsOpen} onClose={() => setTermsOpen(false)} />

      <NasibiEmbedBridge
        onActions={handleNasibiActions}
        pendingConsent={pendingConsent}
        onApproveConsent={handleApproveConsentCheckpoint}
        onDismissConsent={() => setPendingConsent(null)}
        publicEmergencyFlags={publicEmergencyFlags}
        onDismissPublicEmergency={() => setPublicEmergencyFlags(null)}
        bridgeNotice={bridgeNotice}
        onDismissBridgeNotice={() => setBridgeNotice(null)}
      />
    </div>
  )
}
