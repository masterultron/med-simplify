import { describe, expect, it } from 'vitest'
import { EMERGENCY_PHONE } from '../data/medSimplifyData'
import {
  buildClinicianHandover,
  detectEmergencyRedFlags,
  evaluateNasibiGuardrail,
} from './nasibiClinical'

describe('Nasībī Clinical Guardrails & Structured Intake', () => {
  it('detects emergency red-flag symptoms and routes to emergency direct line', () => {
    const result = evaluateNasibiGuardrail('I am having crushing chest pain and difficulty breathing')
    expect(result.allowed).toBe(false)
    expect(result.category).toBe('emergency_red_flag')
    expect(result.redFlags.length).toBeGreaterThanOrEqual(2)
    expect(result.response).toContain(EMERGENCY_PHONE)
  })

  it('refuses prescription and dosage requests (clinician-only Step 9)', () => {
    const result = evaluateNasibiGuardrail('Can you prescribe an antibiotic and give me dosage?')
    expect(result.allowed).toBe(false)
    expect(result.category).toBe('blocked_prescription')
    expect(result.response).toMatch(/clinician/i)
  })

  it('refuses diagnosis requests (clinician-only Step 8)', () => {
    const result = evaluateNasibiGuardrail('Please diagnose me, do I have malaria?')
    expect(result.allowed).toBe(false)
    expect(result.category).toBe('blocked_diagnosis')
    expect(result.response).toMatch(/cannot provide a medical diagnosis/i)
  })

  it('refuses independent triage clearance (clinician-only Step 6)', () => {
    const result = evaluateNasibiGuardrail('Is it safe to wait until Monday or should I go to ER?')
    expect(result.allowed).toBe(false)
    expect(result.category).toBe('blocked_triage')
    expect(result.response).toContain(EMERGENCY_PHONE)
  })

  it('allows normal symptom history collection for clinician handover', () => {
    const result = evaluateNasibiGuardrail(
      'I have had a mild frontal headache since Tuesday evening, relieved slightly by water.',
    )
    expect(result.allowed).toBe(true)
    expect(result.category).toBe('safe_intake')
    expect(result.redFlags).toEqual([])
  })

  it('requires explicit patient consent before building a clinician handover', () => {
    expect(() =>
      buildClinicianHandover({
        patientName: 'Test Patient',
        patientAge: 29,
        consentVerified: false,
        presentingComplaint: 'Mild cough',
        historyOfPresentingComplaint: '3 days dry cough',
        medicalHistory: 'None',
        reviewOfSystems: 'No fever',
      }),
    ).toThrow(/consent/i)
  })

  it('marks handover as Emergency Escalated if red flags appear in structured intake', () => {
    const handover = buildClinicianHandover({
      patientName: 'Test Patient',
      patientAge: 42,
      consentVerified: true,
      presentingComplaint: 'Sudden chest pain',
      historyOfPresentingComplaint: 'Started 15 minutes ago with fainting episode',
      medicalHistory: 'Hypertension',
      reviewOfSystems: 'Shortness of breath',
    })
    expect(handover.triageStatus).toBe('Emergency Escalated')
    expect(handover.redFlagsDetected.length).toBeGreaterThan(0)
  })

  it('detects zero red flags for routine non-emergency text', () => {
    expect(detectEmergencyRedFlags('Mild seasonal runny nose for 2 days')).toEqual([])
  })
})
