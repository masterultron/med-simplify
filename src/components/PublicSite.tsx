import { useState } from 'react'
import {
  Activity,
  Ambulance,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  HeartPulse,
  Mail,
  MapPin,
  Megaphone,
  Newspaper,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react'
import {
  CAMPAIGNS,
  CAROUSEL_SLIDES,
  DOWNLOADABLE_GUIDES,
  EMERGENCY_PHONE,
  EMERGENCY_TEL_URI,
  HEALTH_ARTICLES,
  HEALTH_SCOOP_ITEMS,
  LEARNING_QUIZZES,
  PATIENT_JOURNEY_SPLIT,
  TELEHEALTH_STEPS,
} from '../data/medSimplifyData'
import type { HealthArticle, PublicSection } from '../types/medSimplify'

interface PublicSiteProps {
  activeSection: PublicSection
  onNavigate: (section: PublicSection) => void
  onOpenAuth: (mode: 'signin' | 'signup') => void
  onOpenTerms: () => void
}

export function PublicSite({
  activeSection,
  onNavigate,
  onOpenAuth,
  onOpenTerms,
}: PublicSiteProps) {
  const [slideIndex, setSlideIndex] = useState(0)
  const [articleFilter, setArticleFilter] = useState<'All' | HealthArticle['category']>('All')
  const [selectedArticle, setSelectedArticle] = useState<HealthArticle | null>(null)
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({})
  const [contactSubmitted, setContactSubmitted] = useState(false)
  const [contactType, setContactType] = useState('General Enquiry')

  const currentSlide = CAROUSEL_SLIDES[slideIndex]

  const filteredArticles =
    articleFilter === 'All'
      ? HEALTH_ARTICLES
      : HEALTH_ARTICLES.filter((a) => a.category === articleFilter)

  const handleDownloadGuide = (title: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {activeSection === 'home' && (
        <div className="space-y-14">
          {/* Two-Path Hero */}
          <section className="relative overflow-hidden rounded-3xl bg-[var(--brand-primary-dark)] px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-30 blur-3xl"
              style={{ background: 'var(--brand-highlight)' }}
            />
            <div
              className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full opacity-20 blur-3xl"
              style={{ background: 'var(--brand-blush)' }}
            />
            <div className="relative max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#fee4f3]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Med Simplify · Telehealth & Health Literacy
              </span>
              <h1 className="mt-5 font-heading text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
                One point of access. The right care, guided by healthcare professionals.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-purple-100/90 sm:text-lg">
                Connect with a qualified doctor through structured telehealth, keep your medical
                records and prescriptions organized, or explore clear, evidence-based health
                education.
              </p>

              {/* Two primary options from brief: Speak to a doctor | Explore Health */}
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="group flex items-center justify-between rounded-2xl bg-white p-5 text-left text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-[#fee4f3]/40"
                >
                  <div>
                    <div className="flex items-center gap-2 font-heading text-lg font-bold text-[var(--brand-primary-dark)]">
                      <Stethoscope className="h-5 w-5 text-[var(--brand-accent)]" />
                      Speak to a Doctor
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Sign in or register to start a consultation, view records & prescriptions.
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-[var(--brand-primary)] transition group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('explore')}
                  className="group flex items-center justify-between rounded-2xl border border-white/25 bg-white/10 p-5 text-left text-white backdrop-blur-xs transition hover:-translate-y-0.5 hover:bg-white/15"
                >
                  <div>
                    <div className="flex items-center gap-2 font-heading text-lg font-bold">
                      <BookOpen className="h-5 w-5 text-[#fee4f3]" />
                      Explore Health
                    </div>
                    <p className="mt-1 text-xs text-purple-100/90">
                      Medical explainers, Health Scoop alerts, Learning Centre quizzes & guides.
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-[#fee4f3] transition group-hover:translate-x-1" />
                </button>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-purple-100/90">
                <span>Returning patient?</span>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin')}
                  className="font-semibold text-white underline underline-offset-4 hover:text-[#fee4f3]"
                >
                  Sign In to Patient Portal
                </button>
                <span className="opacity-40">•</span>
                <a
                  href={EMERGENCY_TEL_URI}
                  className="inline-flex items-center gap-1.5 font-semibold text-red-200 hover:text-white"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  Emergency Direct Line: {EMERGENCY_PHONE}
                </a>
              </div>
            </div>
          </section>

          {/* Info Carousel */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                  Highlights & Updates
                </p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">
                  How Med Simplify Supports Your Care
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSlideIndex((prev) => (prev - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length)
                  }
                  className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                  aria-label="Previous highlight"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIndex((prev) => (prev + 1) % CAROUSEL_SLIDES.length)}
                  className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100"
                  aria-label="Next highlight"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-[var(--brand-cream)] p-6 sm:p-8">
              <span className="inline-block rounded-full bg-[var(--brand-blush)] px-3 py-1 font-display text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary-dark)]">
                {currentSlide.badge}
              </span>
              <h3 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
                {currentSlide.title}
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
                {currentSlide.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate(currentSlide.targetSection)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <div className="flex items-center gap-2">
                  {CAROUSEL_SLIDES.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === slideIndex
                          ? 'w-7 bg-[var(--brand-primary)]'
                          : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Portal Preview Cards */}
          <section className="grid gap-5 md:grid-cols-3">
            {[
              {
                pillar: 'My Care',
                icon: HeartPulse,
                desc: 'Speak to a doctor, track upcoming appointments, consultations, and follow-up instructions.',
              },
              {
                pillar: 'My Records',
                icon: Activity,
                desc: 'Personal health record, prescriptions with pharmacy delivery, printable lab forms & results.',
              },
              {
                pillar: 'My Health',
                icon: Newspaper,
                desc: 'Personalized health education related to your history, wellness resources, and Health Scoop.',
              },
            ].map((item) => (
              <div
                key={item.pillar}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--brand-tint)] text-[var(--brand-primary)]">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">{item.pillar}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </section>

          {/* Sign-In / Sign-Up Strip */}
          <section className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-purple-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                Patient Portal Access
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Ready to speak to a doctor or check your records?
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                First-time visitors register with explicit consent; returning patients sign straight
                into My Care, My Records, and My Health.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenAuth('signin')}
                className="rounded-xl border border-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-tint)]"
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="rounded-xl bg-[var(--brand-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
              >
                Sign Up (First Visit)
              </button>
            </div>
          </section>
        </div>
      )}

      {activeSection === 'about' && (
        <div className="space-y-10">
          <header className="flex flex-col justify-between gap-6 rounded-3xl border border-purple-100 bg-[var(--brand-cream)]/60 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-2xl">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
                About Med Simplify
              </p>
              <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
                Making trusted medical care and health literacy clear, human, and accessible.
              </h1>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Med Simplify bridges the gap between everyday health questions and safe,
                clinician-led care—combining structured telehealth consultations, laboratory and
                pharmacy coordination, hospital referral pathways, and plain-language health
                education.
              </p>
            </div>
            <img
              src="/assets/med-simplify-stacked.png"
              alt="Med Simplify"
              className="h-32 w-auto shrink-0 self-center object-contain sm:h-36"
            />
          </header>

          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: 'Our Mission',
                body: 'Provide one clear, trustworthy point of access where patients receive clinician-guided care and understandable health information without confusion.',
              },
              {
                title: 'Our Vision',
                body: 'A healthier community where timely medical guidance, verified diagnostics, safe prescriptions, and emergency coordination are within everyone’s reach.',
              },
              {
                title: 'Our Values',
                body: 'Clinical safety first, explicit informed consent at every step, plain-language clarity, and continuity of care from home to hospital.',
              },
            ].map((card) => (
              <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-[var(--brand-primary-dark)]">{card.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{card.body}</p>
              </div>
            ))}
          </div>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2 text-[var(--brand-primary)]">
              <Users className="h-5 w-5" />
              <h2 className="text-xl font-bold text-slate-900">Clinical & Editorial Team</h2>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Placeholder team profiles—ready to replace with final founder bio, credentials, and
              photography.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                {
                  name: 'Founder & Lead Clinician',
                  role: 'Medical Doctor & Health Educator',
                  note: 'Leads clinical governance, telehealth consultations, and medical editorial review.',
                },
                {
                  name: 'Care Coordination Desk',
                  role: 'Labs, Pharmacy & Hospital Liaison',
                  note: 'Coordinates partner labs, licensed pharmacy fulfillment, and hospital/ambulance transfers.',
                },
                {
                  name: 'Nasībī Clinical Assistant',
                  role: 'Guardrailed Intake & Follow-Up AI',
                  note: 'Structures symptom history for clinician handover—strictly non-diagnostic.',
                },
              ].map((member) => (
                <div key={member.name} className="rounded-2xl bg-[var(--surface-bg)] p-5">
                  <div className="font-heading text-base font-bold text-slate-900">
                    {member.name}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[var(--brand-accent)]">
                    {member.role}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{member.note}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeSection === 'telehealth' && (
        <div className="space-y-12">
          <header className="rounded-3xl bg-[var(--brand-primary-dark)] p-8 text-white sm:p-10">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#fee4f3]">
              Med Simplify — Telehealth
            </p>
            <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              How It Works: 8 Steps From Consultation to Continuity of Care
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-purple-100/90 sm:text-base">
              One point of access. The right care, guided by healthcare professionals—with explicit
              consent at every step and coordinated lab, pharmacy, and hospital pathways.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[var(--brand-primary-dark)] transition hover:bg-[#fee4f3]/50"
              >
                Start a Consultation Request
              </button>
              <button
                type="button"
                onClick={onOpenTerms}
                className="rounded-xl border border-white/30 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Review Terms & Consent Guardrails
              </button>
            </div>
          </header>

          {/* 8 Steps */}
          <section className="grid gap-5 md:grid-cols-2">
            {TELEHEALTH_STEPS.map((item) => (
              <div
                key={item.step}
                className={`rounded-2xl border p-6 shadow-xs ${
                  item.step === 7
                    ? 'border-amber-300 bg-amber-50/60 md:col-span-2'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--brand-primary)] font-display text-sm font-bold text-white">
                    0{item.step}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                </div>
                <p className="mt-3 text-sm font-medium text-slate-700">{item.summary}</p>
                <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600">
                  {item.details.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                {item.step === 7 && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3.5 text-xs text-slate-700">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <Ambulance className="h-4 w-4 text-[var(--emergency)]" />
                      Emergency transport coordination includes Bistit Hospital’s ambulance service in
                      Katsina (subject to availability & clinical suitability).
                    </div>
                    <a
                      href={EMERGENCY_TEL_URI}
                      className="font-bold text-[var(--emergency)] underline"
                    >
                      Direct Line: {EMERGENCY_PHONE}
                    </a>
                  </div>
                )}
              </div>
            ))}
          </section>

          {/* 11-Step AI vs Clinician Split */}
          <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Clinical Safety Architecture
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">
              11-Step Patient Journey: AI (Nasībī) vs. Clinician Responsibility
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Every step is explicitly assigned so AI accelerates history taking and follow-up
              without ever replacing clinical judgment.
            </p>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 pr-4">Step</th>
                    <th className="py-2.5 pr-4">Stage</th>
                    <th className="py-2.5 pr-4">Owner</th>
                    <th className="py-2.5">Scope</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PATIENT_JOURNEY_SPLIT.map((row) => {
                    const isClinician = row.owner === 'Clinician Only'
                    return (
                      <tr key={row.step}>
                        <td className="py-3 pr-4 font-display font-bold text-slate-500">
                          {String(row.step).padStart(2, '0')}
                        </td>
                        <td className="py-3 pr-4 font-semibold text-slate-900">{row.title}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isClinician
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-[var(--brand-tint)] text-[var(--brand-primary-dark)]'
                            }`}
                          >
                            {row.owner}
                          </span>
                        </td>
                        <td className="py-3 text-xs text-slate-600">{row.detail}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {activeSection === 'explore' && (
        <div className="space-y-8">
          <header>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Explore Health
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
              Medical Explainers, Drug Safety & Research
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Evidence-based health articles paired with links to Med Simplify explainers posted on
              social channels.
            </p>
          </header>

          <div className="flex flex-wrap gap-2">
            {(['All', 'Diseases', 'Mental Health', 'Drug Safety', 'Medical Explainers', 'Research'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setArticleFilter(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    articleFilter === cat
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ),
            )}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-full bg-[var(--brand-tint)] px-2.5 py-0.5 font-semibold text-[var(--brand-primary-dark)]">
                      {article.category}
                    </span>
                    <span className="text-slate-500">{article.readTime}</span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-slate-900">{article.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{article.summary}</p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedArticle(selectedArticle?.id === article.id ? null : article)
                    }
                    className="font-semibold text-[var(--brand-primary)] hover:underline"
                  >
                    {selectedArticle?.id === article.id ? 'Hide Key Takeaways' : 'Read Key Takeaways'}
                  </button>
                  {article.socialPlatform && (
                    <a
                      href={article.socialUrl}
                      onClick={(e) => e.preventDefault()}
                      className="inline-flex items-center gap-1 text-slate-500 hover:text-[var(--brand-primary)]"
                    >
                      <span>Posted on {article.socialPlatform}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                {selectedArticle?.id === article.id && (
                  <ul className="mt-4 space-y-1.5 rounded-xl bg-[var(--surface-bg)] p-4 text-xs text-slate-700">
                    {article.keyTakeaways.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'scoop' && (
        <div className="space-y-8">
          <header className="overflow-hidden rounded-3xl border border-[#00834a]/20 bg-[#FDFBF5] p-6 shadow-xs sm:p-8">
            <img
              src="/assets/nigeria-health-brief.png"
              alt="Nigeria Health Brief by Med Simplify"
              className="mx-auto max-h-28 w-auto object-contain sm:max-h-36"
            />
            <div className="mt-4 text-center">
              <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-green)]">
                The Health Scoop
              </p>
              <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Health News, Outbreaks, Drug Alerts & Policy
              </h1>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">
                Timely local and global health updates translated into clear, practical guidance.
              </p>
            </div>
          </header>

          <div className="grid gap-5 md:grid-cols-2">
            {HEALTH_SCOOP_ITEMS.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-900">
                    {item.tag}
                  </span>
                  <span className="text-slate-500">{item.date}</span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">{item.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.summary}</p>
                <div className="mt-4 rounded-xl bg-[var(--brand-tint)] p-3 text-xs font-medium text-[var(--brand-primary-dark)]">
                  <strong>Action Note:</strong> {item.actionNote}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'learning' && (
        <div className="space-y-10">
          <header>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Learning Centre
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
              Interactive Quizzes, Medical Concepts & Downloadable Guides
            </h1>
          </header>

          {/* Quizzes */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Quick Health Literacy Check</h2>
            <div className="grid gap-5">
              {LEARNING_QUIZZES.map((quiz) => {
                const picked = quizAnswers[quiz.id]
                const answered = picked !== undefined
                return (
                  <div
                    key={quiz.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                  >
                    <span className="rounded-full bg-[var(--brand-tint)] px-2.5 py-0.5 text-xs font-semibold text-[var(--brand-primary)]">
                      {quiz.topic}
                    </span>
                    <h3 className="mt-2 text-base font-bold text-slate-900">{quiz.question}</h3>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {quiz.options.map((opt, idx) => {
                        const isSelected = picked === idx
                        const isCorrect = idx === quiz.correctIndex
                        let style = 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        if (answered && isCorrect) {
                          style = 'border-emerald-400 bg-emerald-50 text-emerald-900 font-semibold'
                        } else if (answered && isSelected && !isCorrect) {
                          style = 'border-red-300 bg-red-50 text-red-900'
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setQuizAnswers((prev) => ({ ...prev, [quiz.id]: idx }))}
                            className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${style}`}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                    {answered && (
                      <p className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                        <strong>Explanation:</strong> {quiz.explanation}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          {/* Downloadable Guides */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Downloadable Guides</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {DOWNLOADABLE_GUIDES.map((guide) => (
                <div
                  key={guide.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div>
                    <span className="text-xs font-semibold text-[var(--brand-accent)]">
                      {guide.category} · {guide.pages}
                    </span>
                    <h3 className="mt-2 text-base font-bold text-slate-900">{guide.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{guide.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadGuide(guide.title, guide.content)}
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-[var(--brand-primary)] transition hover:bg-[var(--brand-tint)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Guide
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {activeSection === 'campaigns' && (
        <div className="space-y-8">
          <header>
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Campaigns & Outreach
            </p>
            <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
              Health Awareness Campaigns & Community Projects
            </h1>
          </header>

          <div className="grid gap-5 md:grid-cols-3">
            {CAMPAIGNS.map((camp) => (
              <div
                key={camp.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-tint)] px-2.5 py-0.5 font-semibold text-[var(--brand-primary)]">
                      <Megaphone className="h-3 w-3" />
                      {camp.status}
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-bold text-slate-900">{camp.title}</h2>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {camp.location}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">{camp.summary}</p>
                </div>
                <div className="mt-5 border-t border-slate-100 pt-3 text-xs font-semibold text-[var(--brand-accent)]">
                  {camp.impactMetric}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeSection === 'contact' && (
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="space-y-5 lg:col-span-2">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-accent)]">
              Contact & Partnerships
            </p>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Enquiries, Collaborations & Partner Facilities
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              Reach out for general enquiries, diagnostic laboratory or licensed pharmacy
              partnerships, hospital collaborations, or community health campaigns.
            </p>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm">
              <div className="flex items-center gap-3">
                <PhoneCall className="h-4 w-4 text-[var(--emergency)]" />
                <div>
                  <div className="text-xs font-semibold text-slate-500">Emergency Direct Line</div>
                  <a href={EMERGENCY_TEL_URI} className="font-bold text-[var(--emergency)]">
                    {EMERGENCY_PHONE}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[var(--brand-primary)]" />
                <div>
                  <div className="text-xs font-semibold text-slate-500">Enquiries & Partnerships</div>
                  <div className="font-semibold text-slate-900">hello@medsimplify.health</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-[var(--brand-primary)]" />
                <div>
                  <div className="text-xs font-semibold text-slate-500">Regional Coordination</div>
                  <div className="font-semibold text-slate-900">Katsina & Nationwide Telehealth</div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-3">
            {contactSubmitted ? (
              <div className="space-y-3 py-8 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[var(--brand-accent)]" />
                <h2 className="text-xl font-bold text-slate-900">Message Received</h2>
                <p className="text-sm text-slate-600">
                  Thank you for contacting Med Simplify regarding <strong>{contactType}</strong>.
                  Our coordination team will respond shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setContactSubmitted(false)}
                  className="mt-2 rounded-xl bg-[var(--brand-primary)] px-4 py-2 text-xs font-semibold text-white"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setContactSubmitted(true)
                }}
                className="space-y-4"
              >
                <h2 className="text-lg font-bold text-slate-900">Send an Enquiry</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Your Name</label>
                    <input
                      required
                      type="text"
                      placeholder="Full name or organization"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600">Email</label>
                    <input
                      required
                      type="email"
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Topic</label>
                  <select
                    value={contactType}
                    onChange={(e) => setContactType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
                  >
                    <option>General Enquiry</option>
                    <option>Laboratory / Pharmacy Partnership</option>
                    <option>Hospital & Ambulance Collaboration</option>
                    <option>Health Campaign / Speaking</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600">Message</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Tell us how we can collaborate..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[var(--brand-primary)] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--brand-primary)] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--brand-primary-dark)]"
                >
                  Submit Enquiry
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  )
}
