import type {
  Appointment,
  CampaignItem,
  Consultation,
  DownloadableGuide,
  HandoverSummary,
  HealthArticle,
  HealthScoopItem,
  LabRequest,
  LabResult,
  PatientProfile,
  Prescription,
  QuizQuestion,
} from '../types/medSimplify'

export const EMERGENCY_PHONE = '07046116160'
export const EMERGENCY_TEL_URI = `tel:${EMERGENCY_PHONE}`

export const CAROUSEL_SLIDES = [
  {
    id: 'slide-1',
    badge: 'Telehealth Access',
    title: 'One Point of Access. Care Guided by Clinicians.',
    description:
      'Start a structured consultation request with Nasībī, connect with a qualified doctor over secure chat or video, and receive prescriptions or lab forms in one portal.',
    ctaLabel: 'Explore Telehealth',
    targetSection: 'telehealth' as const,
  },
  {
    id: 'slide-2',
    badge: 'Consent & Safety First',
    title: 'Explicit Consent at Every Step + Direct Emergency Line',
    description:
      'AI assists with structured history and documentation—never diagnosis or prescriptions. Urgent cases can override any conversation to dial 07046116160 immediately.',
    ctaLabel: 'Speak to a Doctor',
    targetSection: 'telehealth' as const,
  },
  {
    id: 'slide-3',
    badge: 'Explore Health & Health Scoop',
    title: 'Trusted Medical Explainers, Drug Safety & Local Updates',
    description:
      'Plain-language medical guides, outbreak alerts, interactive Learning Centre quizzes, and community health campaigns built for everyday clarity.',
    ctaLabel: 'Explore Health',
    targetSection: 'explore' as const,
  },
]

export const TELEHEALTH_STEPS = [
  {
    step: 1,
    title: 'Start Your Consultation Request',
    summary: 'Create an account or log into your patient portal and submit a structured consultation request with explicit consent.',
    details: [
      'Register or sign into your secure Med Simplify Patient Portal.',
      'Nasībī collects your presenting complaint, symptom history, medical background, and review of systems.',
    ],
  },
  {
    step: 2,
    title: 'Get Connected to a Doctor',
    summary: 'A qualified healthcare professional reviews your handover and connects with you via secure chat or video.',
    details: [
      'Clinician performs safety screening, triage, and clinical assessment.',
      'Consultation is arranged through secure chat or video with clear next steps.',
    ],
  },
  {
    step: 3,
    title: 'Get Your Investigations Done',
    summary: 'Download and print your investigation request form directly from your portal and visit a partner lab or book home collection.',
    details: [
      'Doctor issues an official investigation request form in your portal.',
      'Recommended partner laboratory or diagnostic facility, with facility visit or home sample collection where available.',
    ],
  },
  {
    step: 4,
    title: 'Receive Your Results',
    summary: 'Results are shared securely with Med Simplify with your consent, uploaded to your portal, and reviewed by your doctor.',
    details: [
      'Partner lab shares results through agreed confidentiality channels with your consent.',
      'Your doctor is notified automatically to review findings and guide management.',
    ],
  },
  {
    step: 5,
    title: 'Receive Your Prescription & Treatment Plan',
    summary: 'Your doctor establishes a clear treatment plan and issues prescriptions or specialist referrals where clinically indicated.',
    details: [
      'Prescription and clear dosing instructions appear inside My Records.',
      'Specialist or in-person care referral issued whenever necessary.',
    ],
  },
  {
    step: 6,
    title: 'Get Your Medication Delivered',
    summary: 'Your prescription is routed to a participating licensed pharmacy to confirm availability, cost, payment, and delivery.',
    details: [
      'Licensed partner pharmacy confirms stock and total cost before dispatch.',
      'Delivery arranged to your preferred address, subject to location, availability, and regulations.',
    ],
  },
  {
    step: 7,
    title: 'Hospital Referral, Admission & Emergency Transport',
    summary: 'When hospital-based care is needed, Med Simplify coordinates referrals, partner hospitals, and ambulance transport.',
    details: [
      'Doctor prepares a formal referral letter with clinical history, assessment, and lab findings.',
      'Partner hospital coordination based on your location and clinical needs.',
      'Ambulance coordination via participating providers—including Bistit Hospital’s ambulance service in Katsina, subject to availability and suitability.',
      'Receiving hospital team determines admission; Med Simplify maintains authorized continuity of care.',
    ],
  },
  {
    step: 8,
    title: 'Follow-up & Continuity of Care',
    summary: 'Stay supported with follow-up reminders, lab result reviews, and permanent access to your care history.',
    details: [
      'Schedule recommended follow-up consultations and receive automated reminders.',
      'Access past consultation records, prescriptions, and clinician-approved instructions anytime.',
    ],
  },
]

export const PATIENT_JOURNEY_SPLIT = [
  { step: 1, title: 'Patient registration & identification', owner: 'AI (Nasībī)', detail: 'Account creation, identity details, age, and explicit consent.' },
  { step: 2, title: 'Presenting complaint (PC)', owner: 'AI (Nasībī)', detail: 'Captures what brought the patient to seek healthcare.' },
  { step: 3, title: 'History of presenting complaint (HPC)', owner: 'AI (Nasībī)', detail: 'Structured symptom history using clinical follow-up questions.' },
  { step: 4, title: 'Relevant medical history', owner: 'AI (Nasībī)', detail: 'Past medical, surgical, medication, allergy, and family history.' },
  { step: 5, title: 'Review of systems (ROS)', owner: 'AI (Nasībī)', detail: 'Relevant symptoms screened across body systems.' },
  { step: 6, title: 'Safety screening & triage', owner: 'Clinician Only', detail: 'Identifies warning signs and determines the escalation pathway.' },
  { step: 7, title: 'Clinician handover', owner: 'AI (Nasībī)', detail: 'Generates a structured patient history packet for the healthcare professional.' },
  { step: 8, title: 'Clinical consultation', owner: 'Clinician Only', detail: 'Review, examination where possible, assessment, and clinical decision-making.' },
  { step: 9, title: 'Management', owner: 'Clinician Only', detail: 'Diagnosis, investigations, treatment, and prescriptions where appropriate.' },
  { step: 10, title: 'Documentation', owner: 'AI (Nasībī)', detail: 'Assists with structured clinical documentation.' },
  { step: 11, title: 'Follow-up & continuity of care', owner: 'AI (Nasībī)', detail: 'Appointment reminders, follow-up scheduling, and clinician-approved instructions.' },
]

export const HEALTH_ARTICLES: HealthArticle[] = [
  {
    id: 'art-1',
    title: 'Understanding Blood Pressure Numbers Without the Jargon',
    category: 'Diseases',
    readTime: '4 min read',
    summary: 'What systolic and diastolic readings actually mean, when to re-check at home, and warning signs that require urgent clinical review.',
    keyTakeaways: [
      'Measure after sitting quietly for 5 minutes with your arm supported at heart level.',
      'A single elevated reading is not a diagnosis—track a 7-day log for your doctor.',
      'Severe headache, chest pain, or vision changes with high BP require immediate emergency care.',
    ],
    socialPlatform: 'Instagram',
    socialUrl: '#explore-social-bp',
    relatedCondition: 'Hypertension',
  },
  {
    id: 'art-2',
    title: 'Antibiotic Safety: Why Stopping Early Fuels Resistance',
    category: 'Drug Safety',
    readTime: '3 min read',
    summary: 'How to take prescribed antibiotics safely, common drug-food interactions, and why leftover prescriptions should never be shared.',
    keyTakeaways: [
      'Antibiotics treat bacterial infections, not viral colds or flu.',
      'Complete the exact course prescribed by your clinician even if you feel better.',
      'Always share your medication and allergy list before starting a new prescription.',
    ],
    socialPlatform: 'TikTok',
    socialUrl: '#explore-social-antibiotics',
  },
  {
    id: 'art-3',
    title: 'Recognizing Burnout vs. Clinical Anxiety Early',
    category: 'Mental Health',
    readTime: '5 min read',
    summary: 'Practical ways to spot persistent stress, sleep disruption, and physical symptoms of anxiety—and when speaking with a clinician helps.',
    keyTakeaways: [
      'Persistent sleep changes, palpitations, or inability to unwind warrant a supportive medical check.',
      'Rule out medical contributors like thyroid or iron deficiency alongside mental health support.',
    ],
    socialPlatform: 'YouTube',
    socialUrl: '#explore-social-mental-health',
  },
  {
    id: 'art-4',
    title: 'How to Prepare for a Telehealth Consultation',
    category: 'Medical Explainers',
    readTime: '3 min read',
    summary: 'A quick checklist—timeline of symptoms, current medications, allergies, and vitals—so your doctor gets the clearest picture.',
    keyTakeaways: [
      'Note when symptoms started, what makes them better or worse, and any home remedies tried.',
      'Keep photos of medication packs or recent lab slips ready to share securely.',
    ],
    socialPlatform: 'X / Twitter',
    socialUrl: '#explore-social-telehealth',
  },
  {
    id: 'art-5',
    title: 'What Recent Malaria Prevention Research Means for Families',
    category: 'Research',
    readTime: '4 min read',
    summary: 'A plain-language summary of updated fever testing guidance and why rapid diagnostic testing before treatment protects your health.',
    keyTakeaways: [
      'Not every fever is malaria—confirming with an RDT or microscopy avoids missed diagnoses.',
      'Seek urgent hospital assessment for persistent vomiting, confusion, or severe weakness.',
    ],
    relatedCondition: 'Fever / Malaria Prevention',
  },
]

export const HEALTH_SCOOP_ITEMS: HealthScoopItem[] = [
  {
    id: 'scoop-1',
    tag: 'Outbreak Watch',
    date: 'Updated this week',
    title: 'Seasonal Meningitis & Respiratory Illness Vigilance in Northern Nigeria',
    summary: 'Dry, dusty Harmattan winds increase throat irritation and meningitis risk. Early recognition of high fever, stiff neck, or severe headache is critical.',
    actionNote: 'Seek immediate hospital assessment or dial 07046116160 for sudden high fever with neck stiffness or confusion.',
  },
  {
    id: 'scoop-2',
    tag: 'Drug Alert',
    date: 'Regulatory Advisory',
    title: 'Verifying Licensed Pharmacy Dispensing & Batch Numbers',
    summary: 'Patients are advised to obtain prescriptions exclusively from licensed pharmacies and check NAFDAC registration numbers and expiry dates before use.',
    actionNote: 'Med Simplify routes prescriptions only through participating licensed pharmacies.',
  },
  {
    id: 'scoop-3',
    tag: 'Health Policy',
    date: 'Digital Health Update',
    title: 'Patient Data Privacy & Informed Consent Standards in Telehealth',
    summary: 'Digital consultations require transparent consent before sharing clinical records with laboratories, pharmacies, or receiving hospitals.',
    actionNote: 'Every step in the Med Simplify portal logs your explicit consent.',
  },
  {
    id: 'scoop-4',
    tag: 'Global Health',
    date: 'WHO Brief',
    title: 'Updated Guidance on Home Blood Pressure Monitoring & Salt Reduction',
    summary: 'Global cardiovascular guidelines highlight validated upper-arm cuffs and routine follow-up checks as the most cost-effective way to prevent stroke.',
    actionNote: 'Log your readings ahead of your next My Care follow-up.',
  },
]

export const LEARNING_QUIZZES: QuizQuestion[] = [
  {
    id: 'q1',
    topic: 'Emergency Recognition',
    question: 'Which symptom should trigger an immediate emergency call instead of waiting for a routine chat reply?',
    options: [
      'Mild dry cough for 2 days with normal breathing',
      'Sudden crushing chest pain spreading to the left arm or jaw',
      'Requesting a routine refill of vitamins',
      'Asking how to prepare for a fasting blood sugar test',
    ],
    correctIndex: 1,
    explanation: 'Sudden chest pain with radiation is a red-flag emergency sign. Use the red Emergency button (07046116160) or go to the nearest emergency unit immediately.',
  },
  {
    id: 'q2',
    topic: 'Drug Safety',
    question: 'Before a doctor prescribes a new medication, which piece of information is essential to share?',
    options: [
      'Only the symptoms you had today',
      'Your favorite pharmacy color',
      'All current medications, supplements, and known drug allergies',
      'None—doctors never need allergy history for telehealth',
    ],
    correctIndex: 2,
    explanation: 'Sharing current medicines, herbal supplements, and allergies prevents dangerous interactions and allergic reactions.',
  },
  {
    id: 'q3',
    topic: 'Lab Investigations',
    question: 'How does Med Simplify handle laboratory results from partner labs?',
    options: [
      'Results are posted publicly on the homepage',
      'Shared securely with your consent, uploaded to your portal, and reviewed by your doctor',
      'Sent only by unverified text message without doctor review',
      'AI automatically prescribes drugs from lab results without a doctor',
    ],
    correctIndex: 1,
    explanation: 'Lab results are shared securely with your explicit consent, placed in your Patient Portal, and reviewed by your clinician for management.',
  },
]

export const DOWNLOADABLE_GUIDES: DownloadableGuide[] = [
  {
    id: 'guide-1',
    title: 'First-Time Telehealth Preparation Checklist',
    category: 'Patient Guide',
    pages: '2-page quick sheet',
    summary: 'Everything to gather before speaking to your doctor: symptom timeline, medications, allergies, and questions.',
    content: `MED SIMPLIFY — TELEHEALTH PREPARATION CHECKLIST\n================================================\n1. Presenting Complaint: What is your main concern today and when did it start?\n2. Symptom Timeline: Has it improved, stayed the same, or worsened?\n3. Current Medications: List prescription drugs, over-the-counter medicines, and herbal supplements.\n4. Allergies: Note any reactions to medicines, foods, or latex.\n5. Past Medical & Surgical History: Conditions such as hypertension, asthma, diabetes, or prior surgeries.\n6. Emergency Reminder: For severe chest pain, breathing difficulty, fainting, or uncontrolled bleeding, call 07046116160 immediately.\n`,
  },
  {
    id: 'guide-2',
    title: 'Home Blood Pressure & Fever Logging Sheet',
    category: 'Monitoring Guide',
    pages: '1-page tracker',
    summary: 'A clean printable template to record morning/evening blood pressure or fever readings ahead of your consultation.',
    content: `MED SIMPLIFY — HOME VITALS LOGGING SHEET\n========================================\nPatient Name: ________________________  Date Started: ____________\n\nBlood Pressure Tips:\n- Rest seated for 5 minutes before checking.\n- Avoid caffeine or exercise 30 minutes prior.\n- Record Date | Time | Systolic/Diastolic | Pulse | Notes\n\nEmergency Direct Line: 07046116160\n`,
  },
  {
    id: 'guide-3',
    title: 'Safe Medication Storage & Prescription Checklist',
    category: 'Drug Safety',
    pages: '2-page guide',
    summary: 'How to store medicines in warm climates, check expiry dates, and avoid common dosing mistakes.',
    content: `MED SIMPLIFY — SAFE MEDICATION GUIDE\n====================================\n- Store medicines in a cool, dry place away from direct sunlight and out of children's reach.\n- Confirm dosage, frequency, and whether to take with food.\n- Verify NAFDAC number and expiry date on every pack.\n- Never share prescribed antibiotics or stop a course early without clinician advice.\n`,
  },
]

export const CAMPAIGNS: CampaignItem[] = [
  {
    id: 'camp-1',
    title: 'Know Your Numbers — Community Blood Pressure Drive',
    status: 'Active',
    location: 'Katsina & Online',
    summary: 'Free blood pressure awareness education, home-monitoring guides, and early telehealth follow-up pathways for adults.',
    impactMetric: '1,200+ residents reached',
  },
  {
    id: 'camp-2',
    title: 'Antibiotic Stewardship: Ask Before You Self-Medicate',
    status: 'Ongoing Community Project',
    location: 'Digital & Campus Outreach',
    summary: 'Plain-language explainers and Q&A sessions helping families understand when lab testing and clinician review are needed before taking antibiotics.',
    impactMetric: '18 educational explainers published',
  },
  {
    id: 'camp-3',
    title: 'Maternal & Young Family Emergency Readiness',
    status: 'Upcoming',
    location: 'Katsina State Partner Clinics',
    summary: 'Teaching families key red-flag symptoms and how coordinated hospital referrals and ambulance transport work when minutes matter.',
    impactMetric: 'Partnering with local facilities',
  },
]

export const DEMO_PATIENT: PatientProfile = {
  id: 'MS-PT-1042',
  fullName: 'Amina Abdullahi',
  email: 'amina.demo@medsimplify.health',
  phone: '0803 555 0194',
  age: 31,
  sex: 'Female',
  location: 'Katsina, Nigeria',
  bloodGroup: 'O+',
  allergies: ['Penicillin (rash)'],
  chronicConditions: ['Mild Intermittent Asthma', 'Borderline Elevated Blood Pressure'],
  currentMedications: ['Salbutamol inhaler (as needed)'],
  consents: [
    {
      id: 'c-1',
      step: 'Step 1 — Account Registration & Terms',
      description: 'Accepted Med Simplify Terms & Conditions and digital health data privacy notice.',
      grantedAt: '2026-12-20 09:15',
    },
    {
      id: 'c-2',
      step: 'Step 2 — AI Structured Intake (Nasībī)',
      description: 'Consented to AI-assisted history collection (non-diagnostic) for clinician handover.',
      grantedAt: '2026-12-26 14:10',
    },
    {
      id: 'c-3',
      step: 'Step 4 — Partner Laboratory Results Sharing',
      description: 'Authorized secure transfer of diagnostic lab results to Med Simplify Patient Portal.',
      grantedAt: '2026-12-26 15:40',
    },
  ],
}

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'APT-201',
    doctorName: 'Dr. Zainab Musa (Lead Clinician)',
    specialty: 'General Practice & Telehealth',
    date: '2026-12-30',
    time: '10:30 AM WAT',
    mode: 'Video',
    status: 'Upcoming',
    reason: 'Follow-up review of fasting lipid & blood pressure log',
  },
  {
    id: 'APT-198',
    doctorName: 'Dr. Zainab Musa (Lead Clinician)',
    specialty: 'General Practice & Telehealth',
    date: '2026-12-26',
    time: '02:30 PM WAT',
    mode: 'Secure Chat',
    status: 'Completed',
    reason: 'Persistent evening headaches and mild fatigue',
  },
]

export const INITIAL_HANDOVERS: HandoverSummary[] = [
  {
    id: 'HND-801',
    patientName: 'Amina Abdullahi',
    patientAge: 31,
    createdAt: '2026-12-26 14:18',
    consentVerified: true,
    presentingComplaint: 'Intermittent frontal headaches and mild fatigue for 5 days.',
    historyOfPresentingComplaint:
      'Onset 5 days ago, dull frontal ache rated 4/10, mostly late afternoon. Mildly relieved by rest and hydration. No visual loss, no neck stiffness, no vomiting.',
    medicalHistory:
      'Mild intermittent asthma (Salbutamol PRN). Penicillin allergy (rash). Family history of hypertension in mother.',
    reviewOfSystems: 'No chest pain, no shortness of breath at rest, no fever, no focal weakness.',
    redFlagsDetected: [],
    triageStatus: 'Routine',
    clinicianAssessment: 'Likely tension-type headache; rule out elevated blood pressure and mild anemia.',
    clinicianPlan: 'Ordered FBC and fasting blood glucose via partner lab; 7-day home BP log; Paracetamol PRN.',
  },
]

export const INITIAL_CONSULTATIONS: Consultation[] = [
  {
    id: 'CON-301',
    date: '2026-12-26',
    doctorName: 'Dr. Zainab Musa',
    chiefComplaint: 'Intermittent frontal headaches and mild fatigue',
    channel: 'Secure Chat',
    status: 'Completed',
    handoverId: 'HND-801',
    clinicianNotes:
      'Reviewed Nasībī structured history. No acute neurological red flags. Requested baseline FBC & fasting blood glucose plus 7-day morning/evening blood pressure log.',
    approvedInstructions: [
      'Log morning and evening blood pressure readings for 7 days.',
      'Hydrate well (2–2.5L daily) and prioritize regular sleep.',
      'Seek immediate emergency care (07046116160) if sudden severe headache, blurred vision, or chest pain develops.',
    ],
  },
]

export const INITIAL_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'RX-501',
    date: '2026-12-26',
    doctorName: 'Dr. Zainab Musa',
    diagnosisNote: 'Symptomatic relief while awaiting baseline lab results',
    medications: [
      {
        name: 'Paracetamol 500mg Tablets',
        dosage: '1g (2 tablets)',
        frequency: 'Every 8 hours as needed (max 4g/day)',
        duration: '5 days',
        instructions: 'Take after food with water. Do not combine with other paracetamol-containing medicines.',
      },
      {
        name: 'Oral Rehydration / Electrolyte Sachets',
        dosage: '1 sachet in 1L clean water',
        frequency: 'Sip across the day as needed',
        duration: '3 days',
        instructions: 'Supports hydration during dry Harmattan weather.',
      },
    ],
    pharmacyPartner: 'Med Simplify Partner Pharmacy — Katsina Central (Licensed)',
    fulfillmentStatus: 'Availability Confirmed',
    estimatedCostNgn: 3800,
  },
]

export const INITIAL_LAB_REQUESTS: LabRequest[] = [
  {
    id: 'LAB-REQ-401',
    date: '2026-12-26',
    doctorName: 'Dr. Zainab Musa',
    patientName: 'Amina Abdullahi',
    patientAge: 31,
    tests: ['Full Blood Count (FBC)', 'Fasting Blood Glucose (FBG)'],
    clinicalIndication: 'Baseline evaluation for fatigue and intermittent headaches.',
    partnerLab: 'Katsina Diagnostics & Partner Lab (Accredited)',
    collectionMode: 'Facility Visit',
    labSharingConsent: true,
    status: 'Results Ready',
  },
]

export const INITIAL_LAB_RESULTS: LabResult[] = [
  {
    id: 'LAB-RES-901',
    date: '2026-12-27',
    testName: 'Full Blood Count (FBC) & Fasting Blood Glucose',
    labName: 'Katsina Diagnostics & Partner Lab',
    summary: 'Fasting glucose within normal range; mildly borderline hemoglobin for follow-up discussion.',
    values: [
      { parameter: 'Hemoglobin (Hb)', result: '11.4 g/dL', reference: '12.0 – 15.5 g/dL', flag: 'Attention' },
      { parameter: 'White Blood Cell (WBC)', result: '6.2 ×10⁹/L', reference: '4.0 – 11.0 ×10⁹/L', flag: 'Normal' },
      { parameter: 'Platelets', result: '265 ×10⁹/L', reference: '150 – 450 ×10⁹/L', flag: 'Normal' },
      { parameter: 'Fasting Blood Glucose', result: '4.9 mmol/L', reference: '3.9 – 5.5 mmol/L', flag: 'Normal' },
    ],
    doctorReviewed: true,
    doctorComment:
      'Reviewed by Dr. Zainab Musa: Fasting glucose is reassuringly normal. Hemoglobin is mildly below reference—we will discuss dietary iron support and follow-up at your Dec 30 appointment.',
  },
]
