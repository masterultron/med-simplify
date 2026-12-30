# Med Simplify

Presentation-ready telehealth, patient portal, and health literacy web application for **Med Simplify**.

## Key Features
- **Public Website (8 Sections):** Home (two-path *Speak to a Doctor* | *Explore Health* hero + info carousel), About Us, Telehealth (8-step journey + 11-step AI vs. Clinician split + Katsina/Bistit Hospital ambulance coordination), Explore Health, Health Scoop, Learning Centre (interactive quizzes + downloadable guides), Campaigns, and Contact.
- **Patient Portal (behind Sign In / Sign Up with Consent at Every Step):**
  - **My Care:** Speak to a Doctor (Nasībī structured intake), Upcoming Appointments, Consultations & Clinician-Approved Follow-ups.
  - **My Records:** Personal Health Record, Consent Audit Trail, Prescriptions (with licensed pharmacy delivery flow), Lab Results, and **Printable Investigation Request Forms**.
  - **My Health:** History-linked health education, wellness resources, and Health Scoop updates.
  - **Red Emergency Override Button:** Overrides the conversation flow and opens `tel:07046116160`.
- **Nasībī Clinical Guardrails:** Enforces the strict AI vs. Clinician boundary (refuses diagnosis, prescriptions, and triage clearance; escalates red-flag symptoms immediately to `07046116160`).
- **Clinician Handover Demo View:** Demonstrates Steps 6, 8, 9, and Step 7 hospital referral & ambulance coordination syncing back to the Patient Portal.

## Scripts
```bash
npm install
npm run dev
npm test
npm run build
```

## Production Setup (Zero Recurring Tier Cost)
- Host static build on **Netlify** or **Vercel** free tier.
- Run `docs/SUPABASE_SCHEMA.sql` in a free-tier **Supabase** project and populate `.env` from `.env.example` when ready to connect live auth & database storage.
