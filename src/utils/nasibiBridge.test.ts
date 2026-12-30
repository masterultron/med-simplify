import { describe, expect, it } from 'vitest'
import {
  applyIntakeFieldUpdate,
  DEFAULT_NASIBI_URL,
  NASIBI_TENANT,
  parseNasibiActions,
  resolveNasibiUrl,
} from './nasibiBridge'

describe('Nasībī med-simplify action bridge', () => {
  it('ignores events from other tenants (strict tenant isolation)', () => {
    const actions = parseNasibiActions({
      tenant: 'my-ramadan-companion',
      actions: [{ tool: 'trigger_emergency', args: { redFlags: ['chest pain'] } }],
    })
    expect(actions).toEqual([])
  })

  it('parses trigger_emergency with default emergency line fallback', () => {
    const actions = parseNasibiActions({
      tenant: NASIBI_TENANT,
      actions: [
        {
          tool: 'trigger_emergency',
          args: { redFlags: ['chest pain', 'difficulty breathing'] },
        },
      ],
    })
    expect(actions).toEqual([
      {
        tool: 'trigger_emergency',
        args: {
          redFlags: ['chest pain', 'difficulty breathing'],
          phone: '07046116160',
          tel: 'tel:07046116160',
        },
      },
    ])
  })

  it('parses valid request_consent checkpoints and rejects unknown checkpoints', () => {
    const actions = parseNasibiActions({
      tenant: NASIBI_TENANT,
      actions: [
        { tool: 'request_consent', args: { checkpoint: 'intake' } },
        { tool: 'request_consent', args: { checkpoint: 'invalid_checkpoint' } },
      ],
    })
    expect(actions).toEqual([{ tool: 'request_consent', args: { checkpoint: 'intake' } }])
  })

  it('parses update_intake_field and merges Step 4 history sub-fields cleanly', () => {
    const actions = parseNasibiActions({
      tenant: NASIBI_TENANT,
      actions: [
        {
          tool: 'update_intake_field',
          args: { step: 4, field: 'allergies', value: 'Penicillin' },
        },
      ],
    })
    expect(actions).toHaveLength(1)
    const patch = applyIntakeFieldUpdate(
      {
        presentingComplaint: '',
        historyOfPresentingComplaint: '',
        medicalHistory: 'Conditions: Mild hypertension',
        reviewOfSystems: '',
      },
      actions[0].tool === 'update_intake_field'
        ? actions[0].args
        : { step: 4, field: 'allergies', value: 'Penicillin' },
    )
    expect(patch.medicalHistory).toBe('Conditions: Mild hypertension\nAllergies: Penicillin')
  })

  it('parses generate_handover only when PC and HPC are present', () => {
    const actions = parseNasibiActions({
      tenant: NASIBI_TENANT,
      actions: [
        { tool: 'generate_handover', args: { presentingComplaint: 'Fever' } },
        {
          tool: 'generate_handover',
          args: {
            presentingComplaint: 'Fever for 3 days',
            historyOfPresentingComplaint: 'Started Monday evening with chills',
            redFlagsDetected: [],
          },
        },
      ],
    })
    expect(actions).toHaveLength(1)
    expect(actions[0].tool).toBe('generate_handover')
  })

  it('rejects set_followup_reminder unless clinicianApproved is strictly true', () => {
    const actions = parseNasibiActions({
      tenant: NASIBI_TENANT,
      actions: [
        {
          tool: 'set_followup_reminder',
          args: { label: 'Check blood pressure', clinicianApproved: false },
        },
        {
          tool: 'set_followup_reminder',
          args: { label: 'Repeat blood pressure log', when: 'In 7 days', clinicianApproved: true },
        },
      ],
    })
    expect(actions).toEqual([
      {
        tool: 'set_followup_reminder',
        args: {
          label: 'Repeat blood pressure log',
          when: 'In 7 days',
          clinicianApproved: true,
        },
      },
    ])
  })

  it('resolves VITE_NASIBI_URL with trailing slash stripped and production default fallback', () => {
    expect(resolveNasibiUrl(undefined)).toBe(DEFAULT_NASIBI_URL)
    expect(resolveNasibiUrl('https://nasibi.onrender.com/')).toBe('https://nasibi.onrender.com')
  })
})
