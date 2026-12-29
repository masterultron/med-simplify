-- Med Simplify — Supabase Production Schema (Free-Tier Ready)
-- Run in Supabase SQL Editor when moving from demo shell to live backend.

create table if not exists public.patients (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  full_name text not null,
  email text not null,
  phone text not null,
  age int not null check (age > 0 and age <= 120),
  sex text,
  location text,
  blood_group text,
  allergies text[] default '{}',
  chronic_conditions text[] default '{}',
  current_medications text[] default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.consent_logs (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  step_label text not null,
  description text not null,
  granted_at timestamptz not null default now()
);

create table if not exists public.clinician_handovers (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  consent_verified boolean not null default false,
  presenting_complaint text not null,
  history_of_pc text not null,
  medical_history text,
  review_of_systems text,
  red_flags_detected text[] default '{}',
  triage_status text not null default 'Pending Clinician Triage',
  clinician_assessment text,
  clinician_plan text,
  created_at timestamptz not null default now()
);

create table if not exists public.consultations (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  handover_id uuid references public.clinician_handovers(id),
  doctor_name text not null,
  channel text not null check (channel in ('Secure Chat', 'Video Consultation')),
  status text not null default 'Awaiting Clinician Review',
  clinician_notes text,
  approved_instructions text[] default '{}',
  referral_status text,
  created_at timestamptz not null default now()
);

create table if not exists public.lab_requests (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_name text not null,
  tests text[] not null,
  clinical_indication text,
  partner_lab text not null,
  collection_mode text not null check (collection_mode in ('Facility Visit', 'Home Sample Collection')),
  lab_sharing_consent boolean not null default false,
  status text not null default 'Request Issued (Printable)',
  created_at timestamptz not null default now()
);

create table if not exists public.prescriptions (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  doctor_name text not null,
  diagnosis_note text,
  medications jsonb not null default '[]'::jsonb,
  pharmacy_partner text,
  fulfillment_status text not null default 'Issued',
  estimated_cost_ngn int,
  created_at timestamptz not null default now()
);
