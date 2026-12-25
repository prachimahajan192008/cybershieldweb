# CyberShield — AI-Powered Cybersecurity, UPI Safety & Digital Trust Platform

**Track 04: Cybersecurity & Digital Trust**

**CyberShield — Detect. Understand. Respond. Learn. Prevent.**

CyberShield is an independent citizen cybersecurity platform that helps everyday users identify online scams, inspect UPI IDs before paying, document and track cyber fraud incidents, explore moderated community threat patterns, and practice scam recognition across 110+ interactive drills in English and Hindi.

> **Disclaimer:** CyberShield is an independent citizen safety and education tool. It is **not** an official government, police, banking, or NPCI service and does not replace official reporting via **1930** or [https://cybercrime.gov.in/](https://cybercrime.gov.in/).

---

## Problem Statement

Ordinary digital-payment and messaging users face rapidly evolving scams—fake KYC threats, deceptive UPI collect requests, poisoned search-engine customer care numbers, cloned social profiles, and APK malware. Existing tools either show raw technical verdicts without plain-language explanations or fail to guide victims through immediate evidence preservation and official reporting.

## Proposed Solution & Main Differentiator

CyberShield connects the full citizen cybersecurity lifecycle in one cohesive workspace:

1. **DETECT** — Hybrid deterministic rules + server-side Gemini AI scanning across SMS, WhatsApp, URLs, emails, and social DMs.
2. **EXPLAIN** — **Scam DNA** separates direct text evidence from AI contextual inference, showing a `0–100` risk score, independent confidence rating, highlighted phrases, and safe next steps.
3. **RESPOND** — Structured cyber fraud reporting with an interactive evidence-preservation checklist, Scan-to-Report draft prefill, internal CyberShield tracking (`CS-YYYYMMDD-XXXX`), and immediate **1930 / cybercrime.gov.in** guidance.
4. **LEARN** — **Cybersecurity Awareness Academy** featuring **110 original exercises** across 10 categories, 6 interactive formats, XP, levels, streaks, badges, weak-topic revision, and optional Gemini coaching.
5. **PREVENT** — **UPI Safety Checker** + **Community Cyber Threat Intelligence** with strict intelligence governance (`User-submitted` vs `Moderator-reviewed` vs `Officially verified`) and privacy-safe masking.

---

## Features & Modules

- **3D Interactive Hero & Landing Page**: Procedural Three.js CyberShield core with orbital security rings, threat network nodes, Software-WebGL guard, reduced-motion support, and live quick-scan preview.
- **Module 1 — Suspicious Activity Checker & Scam DNA**: Rule engine (`src/shared/scamRules.ts`) + server-side `gemini-4-hydrogen` contextual analysis (`POST /api/analyze`), safe defanged URL display, Scan-to-Report transfer, and Firestore scan history.
- **Module 2 — UPI Safety Checker**:
  - **A. Format Validation** (`username@handle` syntax check; never claims syntax proves existence).
  - **B. Beneficiary Identity Verification** (`POST /api/upi/check`): Supports an authorized bank/PSP API integration via `AUTHORIZED_UPI_PSP_ENDPOINT` + `AUTHORIZED_UPI_API_KEY`. **When unconfigured, CyberShield honestly displays `"Live beneficiary verification unavailable"` alongside an optional clearly labelled Demo Simulation toggle—never fabricating live NPCI lookups.**
  - **C. Community Fraud Intelligence**: Searches masked `communityThreats` records while preventing a single unverified report from automatically declaring an ID fraudulent.
  - **D. UPI Reporting & Education**.
- **Module 3 — Cyber Fraud Reporting & Tracking**: Immediate 1930 helpline panel, 9 incident categories, credential-leak guard, validated evidence metadata (`PNG/JPG/WEBP/PDF/TXT <= 5 MB`), draft/submit lifecycle, and internal CyberShield status tracking.
- **Module 4 — Community Cyber Threat Intelligence**: Recharts distributions and weekly demo baseline charts, governance tier filters, masked indicators, and server-side AI pattern briefing.
- **Module 5 — Cybersecurity Awareness Academy**: 110 original questions (`src/data/academyBankPart1.ts` & `academyBankPart2.ts`) spanning Beginner/Intermediate/Advanced and 6 exercise formats, XP, levels, 5 badges, category mastery chart, weak-topic revision, and opt-in privacy-safe leaderboard.
- **Admin Moderation Console**: Enforced via verified Firebase Auth + Firestore `admins` / verified bootstrap email rules (not a frontend toggle), supporting report moderation, threat tier promotion, Academy question publishing, user notifications, and immutable `adminAuditLogs`.
- **Bilingual Support**: Full English and Hindi (`हिन्दी`) UI, explanations, and AI outputs.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide React, Recharts, Three.js
- **Backend**: Node.js + Express (`server.ts`) serving Vite in dev and static `dist/` in production
- **AI**: Google GenAI SDK (`@google/genai`, `gemini-4-hydrogen`) strictly on the server
- **Database & Auth**: Firebase Firestore (Enterprise edition via `firebase-applet-config.json`) & Firebase Authentication (Google Sign-In)
- **Validation**: Zod (API & inputs) + Firestore Security Rules (`firestore.rules`)

---

## Database Structure (`firebase-blueprint.json`)

- `/admins/{userId}` — Authorized admin registry
- `/users/{userId}` — Privacy-safe profile & Academy XP/badges (zero PII)
- `/users/{userId}/private/info` — Isolated user email & consent PII
- `/scans/{scanId}` — User-saved Scam DNA scans
- `/fraudReports/{reportId}` — User fraud incident reports & internal moderation status
- `/upiReports/{reportId}` — User-submitted suspicious UPI ID reports
- `/communityThreats/{threatId}` — Masked, moderated community threat intelligence
- `/quizQuestions/{questionId}` — Admin-authored supplementary Academy questions
- `/quizAttempts/{attemptId}` — Immutable quiz attempt records
- `/notifications/{notifId}` — User report update notifications
- `/adminAuditLogs/{logId}` — Immutable moderation audit log

---

## 21st.dev UI Component Usage

The 21st.dev MCP/CLI integration is not available in this sandbox environment. Following the specification, CyberShield implements equivalent bespoke, accessible, dark-command-center React components (`GlassCard`, `AnimatedRiskMeter`, `VerificationTierTag`, `Emergency1930Banner`, `DashboardShell`, and bento layouts) styled consistently with Tailwind CSS v4 and `motion/react`.

---

## Environment Variables & Setup

Configure secrets in AI Studio Secrets (or `.env` locally—never commit secrets):

- `GEMINI_API_KEY` — Required for server-side Gemini AI features (`gemini-4-hydrogen`). If omitted, CyberShield gracefully falls back to deterministic rule-based explanations.
- `AUTHORIZED_UPI_PSP_ENDPOINT` & `AUTHORIZED_UPI_API_KEY` — Optional authorized bank/PSP API credentials for live UPI beneficiary lookup.

### Local Development & Build

```bash
npm install
npm run dev        # Starts Express + Vite on port 3000
npm run lint       # TypeScript typecheck
npm run build      # Production frontend bundle
npm run start      # Serves Express API + built dist/
```

---

## Demo Walkthrough (Hackathon Judges)

Click **Demo Walkthrough** in the top header of the CyberShield console to jump through all 5 scenarios:
1. **Fake KYC Message** — Analyze `"Your bank account will be blocked within 2 hours! Verify your KYC immediately using this link."`
2. **Suspicious UPI ID** — Check `kyc-support@okaxis` or `merchant.demo@okicici` with clearly labelled Demo mode.
3. **Fraud Reporting** — Click *Load Demo Fraud Report*, review the evidence checklist, and submit for an internal `CS-*` reference ID.
4. **Community Threat Intelligence** — Toggle labelled Demo Dataset and generate an AI pattern brief.
5. **Awareness Academy** — Solve the ₹50,000 / ₹499 WhatsApp challenge and earn XP & badges.

---

## Security Considerations & Current Limitations

- **Server-Side AI & Rate Limiting**: `GEMINI_API_KEY` is never bundled into client code; `/api/*` endpoints enforce Zod validation and sliding-window IP rate limiting.
- **Firestore Least Privilege**: `firestore.rules` (audited with `@firebase/eslint-plugin-security-rules`) isolates PII, prevents self-assigned admin roles, locks submitted reports from non-admin status tampering, and keeps `adminAuditLogs` immutable.
- **UPI Beneficiary Limitation**: Live beneficiary name lookup requires an authorized payment ecosystem (bank/PSP/NPCI partner) integration and formal compliance onboarding; without partner credentials, CyberShield explicitly operates in transparent unavailable/demo mode.
- **No Official Agency Integration**: Internal report statuses track CyberShield moderation only and do not connect to NCRP (`cybercrime.gov.in`) or law enforcement databases.

## Future Improvements

- Authorized PSP/bank API adapter for live UPI VPA verification.
- Encrypted cloud object storage with malware scanning for attached evidence files.
- Additional regional Indian language packs beyond English and Hindi.
