import { useState } from 'react'
import { ArrowRight, CheckCircle2, Lock, Sparkles, UserPlus, X } from 'lucide-react'
import type { PatientProfile } from '../types/medSimplify'

interface AuthModalProps {
  open: boolean
  initialMode: 'signin' | 'signup'
  onClose: () => void
  onDemoSignIn: () => void
  onRegister: (profile: PatientProfile) => void
  onOpenTerms: () => void
}

export function AuthModal({
  open,
  initialMode,
  onClose,
  onDemoSignIn,
  onRegister,
  onOpenTerms,
}: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [age, setAge] = useState('28')
  const [sex, setSex] = useState('Female')
  const [location, setLocation] = useState('Katsina, Nigeria')
  const [consentTerms, setConsentTerms] = useState(false)
  const [consentAi, setConsentAi] = useState(false)
  const [error, setError] = useState('')

  if (!open) return null

  const handleSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onDemoSignIn()
    onClose()
  }

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError('Please complete your name, email, and phone number.')
      return
    }
    const parsedAge = Number(age)
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setError('Please enter a valid age.')
      return
    }
    if (!consentTerms || !consentAi) {
      setError('Explicit consent is required at registration before entering the Patient Portal.')
      return
    }

    const now = new Date().toISOString().slice(0, 16).replace('T', ' ')
    const newProfile: PatientProfile = {
      id: `MS-PT-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      age: parsedAge,
      sex,
      location: location.trim() || 'Nigeria',
      bloodGroup: 'Not yet recorded',
      allergies: [],
      chronicConditions: [],
      currentMedications: [],
      consents: [
        {
          id: `c-reg-${Date.now()}`,
          step: 'Step 1 — Patient Registration & Terms',
          description: 'Verified identity details, age, and accepted Med Simplify Terms & Conditions.',
          grantedAt: now,
        },
        {
          id: `c-ai-${Date.now() + 1}`,
          step: 'Step 1 — AI Intake Disclosure Consent',
          description:
            'Acknowledged that Nasībī assists with structured history only and clinicians lead triage, diagnosis, and prescriptions.',
          grantedAt: now,
        },
      ],
    }

    onRegister(newProfile)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Med Simplify Patient Portal
            </p>
            <h2 id="auth-modal-title" className="mt-1 text-2xl font-bold text-slate-900">
              {mode === 'signin' ? 'Sign In to Your Account' : 'First-Time Patient Registration'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Close authentication modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('signin')
              setError('')
            }}
            className={`rounded-lg py-2 transition ${
              mode === 'signin' ? 'bg-white text-[var(--brand-primary)] shadow-xs' : 'text-slate-600'
            }`}
          >
            Returning Patient
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup')
              setError('')
            }}
            className={`rounded-lg py-2 transition ${
              mode === 'signup' ? 'bg-white text-[var(--brand-primary)] shadow-xs' : 'text-slate-600'
            }`}
          >
            First Visit (Sign Up)
          </button>
        </div>

        {mode === 'signin' ? (
          <form onSubmit={handleSignInSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Email Address
              </label>
              <input
                type="email"
                defaultValue="amina.demo@medsimplify.health"
                required
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                Password
              </label>
              <input
                type="password"
                defaultValue="••••••••••••"
                required
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
            >
              <Lock className="h-4 w-4" />
              <span>Sign In to Patient Portal</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="rounded-xl border border-purple-200 bg-[var(--brand-tint)] p-3.5 text-xs text-slate-700">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--brand-primary-dark)]">
                <Sparkles className="h-4 w-4 text-[var(--brand-accent)]" />
                Demo Shell Quick Access
              </div>
              <p className="mt-1">
                Signing in loads the pre-populated demo patient account (Amina Abdullahi) with
                appointments, consultations, prescriptions, printable lab forms, and lab results.
              </p>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSignUpSubmit} className="mt-5 space-y-3.5">
            <div className="rounded-xl bg-[var(--brand-tint)] px-3.5 py-2.5 text-xs text-[var(--brand-primary-dark)]">
              <strong>Step 1 (AI-Guided Registration):</strong> Identity details, age, and explicit
              consent are verified before accessing consultations or medical records.
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Fatima Ibrahim"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0803 000 0000"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Age
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Sex
                </label>
                <select
                  value={sex}
                  onChange={(e) => setSex(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                  City / State
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Katsina, Nigeria"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700">
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={consentTerms}
                  onChange={(e) => setConsentTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[var(--brand-primary)]"
                />
                <span>
                  I accept the{' '}
                  <button
                    type="button"
                    onClick={onOpenTerms}
                    className="font-semibold text-[var(--brand-primary)] underline"
                  >
                    Med Simplify Terms & Conditions
                  </button>{' '}
                  and consent to creating my Patient Portal record.
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={consentAi}
                  onChange={(e) => setConsentAi(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[var(--brand-primary)]"
                />
                <span>
                  I understand that Nasībī AI collects structured health history only, and that
                  triage, diagnosis, and prescriptions are performed solely by licensed clinicians.
                </span>
              </label>
            </div>

            {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
            >
              <UserPlus className="h-4 w-4" />
              <span>Complete Registration & Enter Portal</span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
              <span>Consent is logged with a timestamp in your Patient Portal.</span>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
