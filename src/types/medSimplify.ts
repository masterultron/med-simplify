export type PublicSection =
  | 'home'
  | 'about'
  | 'telehealth'
  | 'explore'
  | 'scoop'
  | 'learning'
  | 'campaigns'
  | 'contact'

export type PortalPillar = 'my-care' | 'my-records' | 'my-health'

export type CareSubTab = 'speak' | 'appointments' | 'consultations'
export type RecordsSubTab = 'history' | 'prescriptions' | 'labs'

export interface ConsentEntry {
  id: string
  step: string
  description: string
  grantedAt: string
}

export interface PatientProfile {
  id: string
  fullName: string
  email: string
  phone: string
  age: number
  sex: string
  location: string
  bloodGroup: string
  allergies: string[]
  chronicConditions: string[]
  currentMedications: string[]
  consents: ConsentEntry[]
}

export interface Appointment {
  id: string
  doctorName: string
  specialty: string
  date: string
  time: string
  mode: 'Video' | 'Secure Chat' | 'Follow-up'
  status: 'Upcoming' | 'Completed' | 'Follow-up Scheduled'
  reason: string
}

export interface HandoverSummary {
  id: string
  patientName: string
  patientAge: number
  createdAt: string
  consentVerified: boolean
  presentingComplaint: string
  historyOfPresentingComplaint: string
  medicalHistory: string
  reviewOfSystems: string
  redFlagsDetected: string[]
  triageStatus: 'Pending Clinician Triage' | 'Routine' | 'Urgent' | 'Emergency Escalated'
  clinicianAssessment?: string
  clinicianPlan?: string
}

export interface Consultation {
  id: string
  date: string
  doctorName: string
  chiefComplaint: string
  channel: 'Secure Chat' | 'Video Consultation'
  status: 'Awaiting Clinician Review' | 'In Review' | 'Completed'
  handoverId?: string
  clinicianNotes?: string
  approvedInstructions?: string[]
  referralStatus?: string
}

export interface Prescription {
  id: string
  date: string
  doctorName: string
  diagnosisNote: string
  medications: {
    name: string
    dosage: string
    frequency: string
    duration: string
    instructions: string
  }[]
  pharmacyPartner: string
  fulfillmentStatus: 'Issued' | 'Availability Confirmed' | 'Out for Delivery' | 'Delivered'
  estimatedCostNgn?: number
}

export interface LabRequest {
  id: string
  date: string
  doctorName: string
  patientName: string
  patientAge: number
  tests: string[]
  clinicalIndication: string
  partnerLab: string
  collectionMode: 'Facility Visit' | 'Home Sample Collection'
  labSharingConsent: boolean
  status: 'Request Issued (Printable)' | 'Sample Collected' | 'Results Ready'
}

export interface LabResult {
  id: string
  date: string
  testName: string
  labName: string
  summary: string
  values: { parameter: string; result: string; reference: string; flag?: 'Normal' | 'Attention' }[]
  doctorReviewed: boolean
  doctorComment: string
}

export interface HealthArticle {
  id: string
  title: string
  category: 'Diseases' | 'Mental Health' | 'Drug Safety' | 'Medical Explainers' | 'Research'
  readTime: string
  summary: string
  keyTakeaways: string[]
  socialPlatform?: 'Instagram' | 'X / Twitter' | 'TikTok' | 'YouTube'
  socialUrl?: string
  relatedCondition?: string
}

export interface HealthScoopItem {
  id: string
  tag: 'Outbreak Watch' | 'Drug Alert' | 'Health Policy' | 'Global Health'
  date: string
  title: string
  summary: string
  actionNote: string
}

export interface QuizQuestion {
  id: string
  topic: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface DownloadableGuide {
  id: string
  title: string
  category: string
  pages: string
  summary: string
  content: string
}

export interface CampaignItem {
  id: string
  title: string
  status: 'Active' | 'Upcoming' | 'Ongoing Community Project'
  location: string
  summary: string
  impactMetric: string
}
