import { EMERGENCY_PHONE, EMERGENCY_TEL_URI } from '../data/medSimplifyData'

export const NASIBI_TENANT = 'med-simplify'
export const DEFAULT_NASIBI_URL = 'https://nasibi.onrender.com'

export type ConsentCheckpoint =
  | 'intake'
  | 'lab_sharing'
  | 'pharmacy'
  | 'hospital_continuity'

export type IntakeFieldName =
  | 'patientName'
  | 'patientAge'
  | 'presentingComplaint'
  | 'historyOfPresentingComplaint'
  | 'medicalHistory'
  | 'surgicalHistory'
  | 'medications'
  | 'allergies'
  | 'familyHistory'
  | 'reviewOfSystems'

export interface TriggerEmergencyArgs {
  redFlags: string[]
  phone: string
  tel: string
}

export interface RequestConsentArgs {
  checkpoint: ConsentCheckpoint
}

export interface UpdateIntakeFieldArgs {
  step: 1 | 2 | 3 | 4 | 5
  field: IntakeFieldName
  value: string | number
}

export interface GenerateHandoverArgs {
  presentingComplaint: string
  historyOfPresentingComplaint: string
  medicalHistory?: string
  reviewOfSystems?: string
  redFlagsDetected: string[]
}

export interface SetFollowupReminderArgs {
  label: string
  when?: string
  clinicianApproved: true
}

export type NasibiAction =
  | { tool: 'trigger_emergency'; args: TriggerEmergencyArgs }
  | { tool: 'request_consent'; args: RequestConsentArgs }
  | { tool: 'update_intake_field'; args: UpdateIntakeFieldArgs }
  | { tool: 'generate_handover'; args: GenerateHandoverArgs }
  | { tool: 'set_followup_reminder'; args: SetFollowupReminderArgs }

export interface NasibiActionEventDetail {
  tenant?: string
  actions?: Array<{ tool: string; args?: Record<string, unknown> }>
}

export interface FollowupReminder {
  id: string
  label: string
  when: string
  clinicianApproved: true
  createdAt: string
}

export interface IntakeFormPatch {
  presentingComplaint?: string
  historyOfPresentingComplaint?: string
  medicalHistory?: string
  reviewOfSystems?: string
}

export const CONSENT_CHECKPOINT_META: Record<
  ConsentCheckpoint,
  { step: string; title: string; description: string }
> = {
  intake: {
    step: 'Step 2 — Nasībī AI Clinical Intake',
    title: 'Clinical Intake Consent Checkpoint',
    description:
      'Consent to Nasībī collecting your Presenting Complaint (PC), History of Presenting Complaint (HPC), Medical History, and Review of Systems (ROS) solely for a structured Clinician Handover.',
  },
  lab_sharing: {
    step: 'Step 4 — Laboratory Investigation Sharing',
    title: 'Laboratory Results & Form Sharing Consent',
    description:
      'Authorize Med Simplify to share your clinician-issued laboratory request with accredited partner laboratories and upload results into your Patient Portal.',
  },
  pharmacy: {
    step: 'Step 6 — Licensed Pharmacy Fulfillment & Delivery',
    title: 'Partner Pharmacy Fulfillment Consent',
    description:
      'Authorize licensed partner pharmacies to verify clinician-issued prescriptions, confirm medication availability, and coordinate delivery.',
  },
  hospital_continuity: {
    step: 'Step 7 — Hospital Referral & Ambulance Continuity',
    title: 'Hospital & Ambulance Continuity Consent',
    description:
      'Authorize Med Simplify to share your clinician summary with a receiving partner hospital or ambulance coordinator (including Bistit Hospital ambulance in Katsina, subject to availability).',
  },
}

const VALID_CHECKPOINTS = new Set<ConsentCheckpoint>([
  'intake',
  'lab_sharing',
  'pharmacy',
  'hospital_continuity',
])

const VALID_INTAKE_FIELDS = new Set<IntakeFieldName>([
  'patientName',
  'patientAge',
  'presentingComplaint',
  'historyOfPresentingComplaint',
  'medicalHistory',
  'surgicalHistory',
  'medications',
  'allergies',
  'familyHistory',
  'reviewOfSystems',
])

export function resolveNasibiUrl(envUrl?: string): string {
  const trimmed = (envUrl ?? '').trim().replace(/\/+$/, '')
  return trimmed || DEFAULT_NASIBI_URL
}

export function parseNasibiActions(detail: NasibiActionEventDetail | null | undefined): NasibiAction[] {
  if (!detail || detail.tenant !== NASIBI_TENANT || !Array.isArray(detail.actions)) {
    return []
  }

  const parsed: NasibiAction[] = []

  for (const item of detail.actions) {
    if (!item || typeof item.tool !== 'string') continue
    const args = item.args ?? {}

    switch (item.tool) {
      case 'trigger_emergency': {
        const redFlags = Array.isArray(args.redFlags)
          ? args.redFlags.filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
          : []
        const phone = typeof args.phone === 'string' && args.phone.trim() ? args.phone.trim() : EMERGENCY_PHONE
        const tel = typeof args.tel === 'string' && args.tel.trim() ? args.tel.trim() : EMERGENCY_TEL_URI
        parsed.push({ tool: 'trigger_emergency', args: { redFlags, phone, tel } })
        break
      }

      case 'request_consent': {
        const checkpoint = args.checkpoint as ConsentCheckpoint
        if (VALID_CHECKPOINTS.has(checkpoint)) {
          parsed.push({ tool: 'request_consent', args: { checkpoint } })
        }
        break
      }

      case 'update_intake_field': {
        const step = Number(args.step)
        const field = args.field as IntakeFieldName
        const value = args.value
        if (
          [1, 2, 3, 4, 5].includes(step) &&
          VALID_INTAKE_FIELDS.has(field) &&
          (typeof value === 'string' || typeof value === 'number')
        ) {
          parsed.push({
            tool: 'update_intake_field',
            args: { step: step as 1 | 2 | 3 | 4 | 5, field, value },
          })
        }
        break
      }

      case 'generate_handover': {
        const presentingComplaint =
          typeof args.presentingComplaint === 'string' ? args.presentingComplaint.trim() : ''
        const historyOfPresentingComplaint =
          typeof args.historyOfPresentingComplaint === 'string'
            ? args.historyOfPresentingComplaint.trim()
            : ''
        if (!presentingComplaint || !historyOfPresentingComplaint) break
        const redFlagsDetected = Array.isArray(args.redFlagsDetected)
          ? args.redFlagsDetected.filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
          : []
        parsed.push({
          tool: 'generate_handover',
          args: {
            presentingComplaint,
            historyOfPresentingComplaint,
            medicalHistory:
              typeof args.medicalHistory === 'string' ? args.medicalHistory.trim() : undefined,
            reviewOfSystems:
              typeof args.reviewOfSystems === 'string' ? args.reviewOfSystems.trim() : undefined,
            redFlagsDetected,
          },
        })
        break
      }

      case 'set_followup_reminder': {
        const label = typeof args.label === 'string' ? args.label.trim() : ''
        if (!label || args.clinicianApproved !== true) break
        parsed.push({
          tool: 'set_followup_reminder',
          args: {
            label,
            when: typeof args.when === 'string' && args.when.trim() ? args.when.trim() : undefined,
            clinicianApproved: true,
          },
        })
        break
      }
    }
  }

  return parsed
}

export function applyIntakeFieldUpdate(
  current: {
    presentingComplaint: string
    historyOfPresentingComplaint: string
    medicalHistory: string
    reviewOfSystems: string
  },
  args: UpdateIntakeFieldArgs,
): IntakeFormPatch {
  const val = String(args.value).trim()
  if (!val) return {}

  switch (args.field) {
    case 'presentingComplaint':
      return { presentingComplaint: val }
    case 'historyOfPresentingComplaint':
      return { historyOfPresentingComplaint: val }
    case 'reviewOfSystems':
      return { reviewOfSystems: val }
    case 'medicalHistory':
      return { medicalHistory: val }
    case 'surgicalHistory':
    case 'medications':
    case 'allergies':
    case 'familyHistory': {
      const labelMap: Record<'surgicalHistory' | 'medications' | 'allergies' | 'familyHistory', string> = {
        surgicalHistory: 'Surgical history',
        medications: 'Medications',
        allergies: 'Allergies',
        familyHistory: 'Family history',
      }
      const prefix = `${labelMap[args.field]}:`
      const lines = current.medicalHistory
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
      const nextLine = `${prefix} ${val}`
      const existingIdx = lines.findIndex((line) => line.toLowerCase().startsWith(prefix.toLowerCase()))
      if (existingIdx >= 0) {
        lines[existingIdx] = nextLine
      } else {
        lines.push(nextLine)
      }
      return { medicalHistory: lines.join('\n') }
    }
    default:
      return {}
  }
}
