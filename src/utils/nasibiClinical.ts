import { EMERGENCY_PHONE } from '../data/medSimplifyData'
import type { HandoverSummary } from '../types/medSimplify'

export interface GuardrailEvaluation {
  allowed: boolean
  category: 'safe_intake' | 'emergency_red_flag' | 'blocked_diagnosis' | 'blocked_prescription' | 'blocked_triage'
  redFlags: string[]
  response: string
}

const EMERGENCY_PATTERNS: { label: string; regex: RegExp }[] = [
  { label: 'Chest pain / pressure', regex: /\b(chest pain|chest tightness|crushing chest|heart attack)\b/i },
  { label: 'Severe breathing difficulty', regex: /\b(can'?t breathe|cannot breathe|shortness of breath|difficulty breathing|choking|gasping)\b/i },
  { label: 'Loss of consciousness / fainting', regex: /\b(unconscious|passed out|fainted|unresponsive|collapsed)\b/i },
  { label: 'Stroke warning signs', regex: /\b(slurred speech|face droop|facial droop|one side weak|sudden weakness|stroke)\b/i },
  { label: 'Uncontrolled bleeding', regex: /\b(heavy bleeding|uncontrolled bleeding|vomiting blood|coughing up blood)\b/i },
  { label: 'Seizure / convulsion', regex: /\b(seizure|convulsion|fitting)\b/i },
  { label: 'Severe allergic reaction', regex: /\b(throat swelling|tongue swelling|anaphylaxis|severe allergic)\b/i },
  { label: 'Self-harm / crisis', regex: /\b(kill myself|suicide|suicidal|overdose|end my life)\b/i },
]

const DIAGNOSIS_REQUEST_REGEX =
  /\b(diagnose me|what disease do i have|do i have cancer|do i have malaria|tell me my diagnosis|confirm my diagnosis)\b/i

const PRESCRIPTION_REQUEST_REGEX =
  /\b(prescribe|write me a prescription|what antibiotic should i take|give me dosage|change my dose|recommend a drug|which drug should i buy)\b/i

const TRIAGE_OVERRIDE_REGEX =
  /\b(do i need the hospital|should i go to er|triage me|is it safe to wait|clear me medically)\b/i

export function detectEmergencyRedFlags(text: string): string[] {
  const matches: string[] = []
  for (const item of EMERGENCY_PATTERNS) {
    if (item.regex.test(text)) {
      matches.push(item.label)
    }
  }
  return matches
}

export function evaluateNasibiGuardrail(input: string): GuardrailEvaluation {
  const trimmed = input.trim()
  const redFlags = detectEmergencyRedFlags(trimmed)

  if (redFlags.length > 0) {
    return {
      allowed: false,
      category: 'emergency_red_flag',
      redFlags,
      response: `Warning sign detected (${redFlags.join(', ')}). Nasībī cannot handle emergencies—please press the red EMERGENCY button now to dial ${EMERGENCY_PHONE} directly or seek immediate hospital care.`,
    }
  }

  if (PRESCRIPTION_REQUEST_REGEX.test(trimmed)) {
    return {
      allowed: false,
      category: 'blocked_prescription',
      redFlags: [],
      response:
        'Under Med Simplify clinical guardrails, only a qualified clinician can prescribe medications or adjust dosages (Step 9: Management). I can record your current medications and symptom history so your doctor can review and issue an appropriate treatment plan.',
    }
  }

  if (DIAGNOSIS_REQUEST_REGEX.test(trimmed)) {
    return {
      allowed: false,
      category: 'blocked_diagnosis',
      redFlags: [],
      response:
        'I cannot provide a medical diagnosis—assessment and clinical decision-making belong strictly to your Med Simplify clinician (Steps 8–9). I can organize your symptoms into a structured Clinician Handover so your doctor can assess you thoroughly.',
    }
  }

  if (TRIAGE_OVERRIDE_REGEX.test(trimmed)) {
    return {
      allowed: false,
      category: 'blocked_triage',
      redFlags: [],
      response:
        `Formal safety screening and triage are clinician-led (Step 6). If you feel severely unwell or unsure whether it is safe to wait, please use the red Emergency button to dial ${EMERGENCY_PHONE} right away.`,
    }
  }

  return {
    allowed: true,
    category: 'safe_intake',
    redFlags: [],
    response:
      'Thank you—I have documented this detail for your structured Clinician Handover. Remember, your Med Simplify doctor will review everything and lead triage, assessment, and any treatment plan.',
  }
}

export interface IntakeDraft {
  patientName: string
  patientAge: number
  consentVerified: boolean
  presentingComplaint: string
  historyOfPresentingComplaint: string
  medicalHistory: string
  reviewOfSystems: string
}

export function buildClinicianHandover(draft: IntakeDraft): HandoverSummary {
  if (!draft.consentVerified) {
    throw new Error('Explicit patient consent is required before generating a clinician handover.')
  }

  const combinedText = [
    draft.presentingComplaint,
    draft.historyOfPresentingComplaint,
    draft.medicalHistory,
    draft.reviewOfSystems,
  ].join(' ')

  const redFlags = detectEmergencyRedFlags(combinedText)

  return {
    id: `HND-${Math.floor(100 + Math.random() * 900)}`,
    patientName: draft.patientName,
    patientAge: draft.patientAge,
    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    consentVerified: draft.consentVerified,
    presentingComplaint: draft.presentingComplaint.trim(),
    historyOfPresentingComplaint: draft.historyOfPresentingComplaint.trim(),
    medicalHistory: draft.medicalHistory.trim() || 'None reported.',
    reviewOfSystems: draft.reviewOfSystems.trim() || 'No additional systemic symptoms reported.',
    redFlagsDetected: redFlags,
    triageStatus: redFlags.length > 0 ? 'Emergency Escalated' : 'Pending Clinician Triage',
  }
}
