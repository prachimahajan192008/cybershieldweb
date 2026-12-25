# 🛡️ CyberShield

<p align="center">
  <strong>Learn. Experience. Recognise. Protect.</strong><br/>
  <em>A Smarter Approach to Cyber Safety and Digital Trust</em>
</p>

<p align="center">
  <a href="https://cybershieldweb.ai.studio">🌐 Live Demo</a> •
  <a href="https://github.com/prachimahajan192008/cybershieldweb">💻 GitHub Repository</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/FastAPI-Python_Backend-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-Frontend-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Express-Node_Runtime-000000?style=flat-square&logo=express&logoColor=white" alt="Express"/>
  <img src="https://img.shields.io/badge/Google_Gemini-AI_%26_TTS-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google Gemini"/>
</p>

---

## 📌 Overview

**CyberShield** is a full-stack cybersecurity and digital trust platform designed to help everyday users recognise online threats, verify suspicious links and payment handles, handle false-positive alerts transparently, and build lasting cyber instincts through interactive practice.

The platform pairs an inspectable, deterministic rule-based scam engine with live server-side DNS/HTTPS verification, UPI handle inspection, fraud reporting with manual review overrides, hands-on simulations and labs, and an accessible **bilingual English and Hindi voice-guided Senior Citizen Mode**.

CyberShield ships with **dual backend support** serving the exact same UI and content:
- **Python (FastAPI) Backend (`python_backend/`)** — Powered by FastAPI, Pydantic, `httpx`, `google-genai`, and Python ports of the scam-detection and UPI engines, complete with a multi-stage Dockerfile for standalone cloud deployment.
- **Node.js (Express) Runtime (`server.ts`)** — Powers the live AI Studio web preview and Vite development server.

**Our mission is to make digital safety understandable, accessible, and practical for everyone.**

---

## 🌐 Live Application

- **Live Website:** [https://cybershieldweb.ai.studio](https://cybershieldweb.ai.studio)
- **GitHub Repository:** [https://github.com/prachimahajan192008/cybershieldweb](https://github.com/prachimahajan192008/cybershieldweb)

---

## 🚨 Problem Statement

The rapid expansion of digital payments, instant messaging, and online banking has created widespread opportunities for digital fraud. Common threats include:

- Phishing links and spoofed government or banking domains.
- Urgency-driven social engineering across SMS, email, WhatsApp, and social media.
- Deceptive UPI collect requests and "enter PIN / scan QR to receive money" traps.
- Fake customer support helplines and impersonation handles.
- Opaque automated scam filters that trigger false positives on legitimate notices without explanation or appeal.
- Accessibility barriers for senior citizens and non-technical users.

CyberShield addresses these gaps by combining explainable verification tools with experiential cybersecurity training and bilingual voice assistance.

---

## 🎯 Objectives

- Deliver transparent, rule-by-rule scam explanations instead of unexplained risk scores.
- Verify external URLs with live server-side DNS resolution and HTTPS/TLS checks alongside SSRF protections.
- Provide a human-in-the-loop false-positive dispute and override workflow with an auditable history.
- Help users inspect UPI Virtual Payment Addresses (VPAs) and recognise payment-fraud tactics.
- Strengthen real-world decision-making under pressure via interactive simulations, a forensic escape room, quizzes, and cybersecurity labs.
- Improve digital-safety accessibility through a simplified English and Hindi voice-guided Senior Citizen Mode.

---

## ✨ Key Features

| Feature | Description |
| :--- | :--- |
| 🔍 **Transparent Scam Detection** | 12 predefined weighted rules (+ dynamic unverified-domain checks) with matched terms, defanged links, and false-positive caveats. |
| 🤖 **AI-Assisted Second Opinion** | Optional Google Gemini contextual triage distinguishing real fraud from surface-keyword false positives. |
| 🌐 **Live URL Verification** | Server-side SSRF-protected DNS lookup, HTTPS/TLS reachability check, HTTP status check, and official domain classification. |
| 💳 **UPI Handle Inspection** | VPA syntax validation, 14 consumer PSP handle mappings, impersonation keyword detection, and a privacy-masked community directory. |
| 🚨 **Fraud Reporting & Override** | Incident reporting, Citizen vs. Reviewer role views, automated-vs.-manual verdict comparison, override workflow, and audit trail. |
| ⚖️ **J.A.R.V.I.S. vs U.L.T.R.O.N. Protocol** | Interactive digital-defence dashboard contrasting cleared legitimate notices against active or unresolved threats. |
| 🎮 **Cyber Playground & Escape Room** | 5 scenario simulations and a timed 4-stage forensic investigation mission with an Evidence Locker. |
| 🧪 **Knowledge Arena & Cyber Labs** | 5 quiz modes (including 45s Timed Blitz) and 5 interactive technical labs (Password, URL Anatomy, OSINT, Encryption, App Permissions). |
| 🗣️ **Senior Citizen Mode (EN / HI)** | High-contrast, large-text bilingual interface with hybrid Gemini neural WAV voice guidance and device speech fallback. |
| 🧠 **Cyber Safety Profile & AI Coach** | 3-dimension readiness scoring (Knowledge, Recognition, Decision-making), Recharts visuals, and optional Gemini coaching. |

---

## 🔍 Feature Highlights

### 1. Transparent Rule-Based Scam Detection
Inspects **URLs, Emails, SMS, WhatsApp messages, and Social Media posts** using inspectable rules spanning Social Engineering, Link & Domain, Payment Fraud, and Credential Theft. Links are automatically defanged (`hxxp://`) in previews, and every triggered rule explains both *why* it fired and *when* it can cause a false positive.

### 2. Live DNS & HTTPS URL Verification
Normalises user-submitted links, extracts effective root domains, blocks private/reserved IPv4 & IPv6 ranges (pre- and post-DNS SSRF protection), performs live DNS resolution, and runs a strict-timeout HTTPS/TLS check (`redirect: manual`) to identify unregistered, spoofed, unreachable, or verified official domains. *Note: HTTPS availability alone never guarantees a site is legitimate.*

### 3. AI-Assisted Contextual Analysis & Personal Coach
When `GEMINI_API_KEY` is configured on the server, Google Gemini provides structured JSON second opinions (`/api/analyze`) and personalised next-step training plans (`/api/coach`) strictly grounded in attempted activities. Without an API key, all deterministic rules, live URL checks, and local profile insights continue working seamlessly.

### 4. UPI Handle Inspection
Validates VPA format (`username@handle`), identifies major Indian consumer PSP handles (Google Pay, PhonePe, Paytm, BHIM, ICICI, SBI, HDFC), flags impersonation terms (`kyc`, `refund`, `helpline`, etc.), and masks community-reported IDs for privacy. *Live beneficiary account-holder lookup requires authorised NPCI/PSP bank APIs.*

### 5. Fraud Reporting & False-Positive Override Workflow
Allows citizens to report suspicious incidents or dispute suspected false positives. Reviewers can compare the immutable automated rule score side-by-side with manual evidence, classify cases as **Legitimate (Cleared)**, **Suspicious (Confirmed)**, or **Inconclusive (Unresolved)**, and log every action in a timestamped audit trail.

### 6. Interactive Learning Suite
- **Cyber Playground:** Phishing Detective, UPI Fraud Simulator, Social Engineering Simulator, Fake Job Offer Detective, and Online Shopping Scam Challenge.
- **Cyber Escape Room:** Timed 4-stage forensic investigation combining Call, WhatsApp, and SMS evidence.
- **Knowledge Arena:** 5 quiz modes, difficulty filters, Daily Challenge, and 45-second Timed Blitz.
- **Cyber Lab:** Password Strength, Phishing URL Anatomy, Digital Footprint OSINT, Encryption, and App Permission Checker.

### 7. Bilingual Senior Citizen Mode
Provides an ultra-legible, high-contrast 5-screen experience in **English** and **Hindi** with one-tap voice guidance powered by `/api/tts` (Gemini WAV audio with server-side LRU caching and Web Audio API playback) plus automatic browser Web Speech fallback.

---

## ⚙️ Application Workflow

```mermaid
flowchart TD
    A[User Opens CyberShield] --> B{Choose Experience}
    B -->|Standard Workspace| C[Dashboard + WebGL2 Warp Carousel]
    B -->|Accessibility Mode| S[Senior Citizen Mode: EN / HI + Voice]

    C --> D[Suspicious Checker]
    C --> E[UPI Safety Inspector]
    C --> F[Fraud Reporting & Review]
    C --> G[Learning Suite: Playground / Escape Room / Arena / Labs / Profile]

    D --> D1[Transparent Rule Engine]
    D1 --> D2[Live DNS & HTTPS Check]
    D2 --> D3[Optional Gemini Second Opinion]
    D3 --> F

    F --> F1[Submit or Dispute Report]
    F1 --> F2[Reviewer Automated vs Manual Comparison]
    F2 --> F3[Override Status & Append Audit Trail]

    G --> G1[Update Readiness Profile & XP]
    G1 --> G2[Optional Gemini Personal Coach]

    S --> S1[Simplified Check, UPI Guide & Practice]
    S1 --> S2[Gemini WAV Voice or Device Speech Fallback]
```

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    U[User Browser] --> FE["React 19 + TypeScript + Tailwind UI<br/>(WebGL2 WarpCarousel, Recharts, Web Audio)"]

    FE --> RULES["Client Rule Engine & UPI Validator<br/>(src/engine/)"]
    FE <--> LS[("Browser localStorage<br/>Reports, Scans, UPI, Progress")]

    FE -- "/api/*" --> BE{"Backend Server Choice<br/>(Identical API Contract)"}
    BE -->|Python Deployment| PY["Python FastAPI Backend<br/>(python_backend/main.py + Pydantic + httpx)"]
    BE -->|AI Studio / Node Dev| NODE["Express TypeScript Server<br/>(server.ts + Zod)"]

    PY --> PYENG["Python Rules & UPI Engines<br/>(scam_rules.py, upi_validator.py)"]
    PY --> VERIFY["Live DNS & HTTPS Verifier<br/>(SSRF Guard + TLS Probe)"]
    NODE --> VERIFY

    PY --> GEMINI["Google Gemini API<br/>(Contextual Triage, AI Coach, EN/HI TTS)"]
    NODE --> GEMINI
```

---

## 🛠️ Technology Stack

### Frontend
| Technology | Purpose |
| :--- | :--- |
| **React 19 & TypeScript** | Type-safe SPA architecture and interactive views |
| **Vite 8** | Fast development server and production bundling |
| **Tailwind CSS 4** | Warp Studio optical gallery styling and responsive layouts |
| **WebGL2 / GLSL & Canvas 2D** | Custom B-spline mesh gradient shader in `WarpCarousel` with 2D fallback |
| **Motion (`motion/react`)** | Smooth view transitions and micro-interactions |
| **Recharts** | Readiness and Defence Protocol analytics charts |
| **Lucide React** | UI icon system |
| **Web Audio & Web Speech APIs** | Bilingual voice playback and fallback in Senior Citizen Mode |

### Python Backend (`python_backend/`)
| Technology | Purpose |
| :--- | :--- |
| **Python 3.11+** | Backend runtime, `socket`, `ipaddress`, `wave`, `urllib.parse`, `asyncio` |
| **FastAPI & Uvicorn** | High-performance async REST API server & compiled UI static serving |
| **Pydantic v2** | Strict request payload validation |
| **httpx** | Async HTTPS/TLS URL probing with timeouts and manual redirect control |
| **google-genai** | Server-side Gemini AI triage, coaching, and English/Hindi audio synthesis |
| **python-dotenv** | Local environment configuration |

### Node.js / AI Studio Runtime (`server.ts`)
| Technology | Purpose |
| :--- | :--- |
| **Node.js & Express** | Dev middleware host and AI Studio production runtime |
| **Zod** | Runtime request schema validation |
| **@google/genai** | Server-side Gemini SDK integration |

---

## 📂 Project Structure

```text
cybershieldweb/
├── python_backend/                  # Standalone Python (FastAPI) backend & Docker deployment
│   ├── __init__.py
│   ├── main.py                      # FastAPI server (/api/* + serves compiled dist/ UI)
│   ├── scam_rules.py                # Python port of 12 transparent scam rules & domain checks
│   ├── upi_validator.py             # Python port of UPI VPA validator & privacy masking
│   ├── requirements.txt             # Python dependencies
│   ├── Dockerfile                   # Multi-stage Docker build (UI + Python runtime)
│   └── README.md                    # Python run & cloud deployment guide
├── src/
│   ├── App.tsx                      # Application shell, navigation, role/language state
│   ├── main.tsx                     # React entry point
│   ├── index.css                    # Tailwind CSS v4 & Warp Studio theme tokens
│   ├── types.ts                     # Shared TypeScript interfaces
│   ├── engine/
│   │   ├── scamRules.ts             # Transparent JS scam-detection rule engine
│   │   └── upiValidator.ts          # UPI VPA syntax & impersonation inspector
│   ├── utils/
│   │   └── profileMetrics.ts        # 3-dimension readiness scoring & badge logic
│   ├── data/
│   │   ├── arenaData.ts             # Knowledge Arena question bank
│   │   ├── i18n.ts                  # English & Hindi copy dictionary
│   │   └── seedData.ts              # Educational sample reports & UPI entries
│   └── components/
│       ├── DashboardView.tsx        # Hero with live WebGL2 WarpCarousel & KPIs
│       ├── DefenceProtocolView.tsx  # J.A.R.V.I.S. vs U.L.T.R.O.N. protocol dashboard
│       ├── SuspiciousCheckerView.tsx
│       ├── FraudReportingView.tsx
│       ├── ReportReviewModal.tsx
│       ├── UpiSafetyView.tsx
│       ├── CyberPlaygroundView.tsx
│       ├── CyberEscapeRoomView.tsx
│       ├── KnowledgeArenaView.tsx
│       ├── CyberLabView.tsx
│       ├── CyberProfileCoachView.tsx
│       ├── SeniorModeView.tsx
│       └── ui/
│           ├── CyberUI.tsx
│           └── WarpCarousel.tsx
├── server.ts                        # Express server for Node.js / AI Studio runtime
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
└── .gitignore
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js `v20+`** (or **`v22.6+`** for `npm start`) — required to build the frontend UI bundle
- **Python `3.11+`** — required to run the Python FastAPI backend
- **Git**
- **Optional:** A Google Gemini API key (`GEMINI_API_KEY`) for AI Second Opinion, AI Personal Coach, and neural English/Hindi TTS

### 1. Clone the Repository

```bash
git clone https://github.com/prachimahajan192008/cybershieldweb.git
cd cybershieldweb
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Set `GEMINI_API_KEY` inside `.env` (optional—never commit `.env` to Git). All core deterministic features, live DNS/HTTPS checks, simulations, labs, and browser speech fallback work even without an API key.

---

### Option A: Run with the Python (FastAPI) Backend

```bash
# 1. Build the exact frontend UI once
npm install
npm run build

# 2. Install Python dependencies
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r python_backend/requirements.txt

# 3. Start the FastAPI server (serves both /api/* and the exact UI)
uvicorn python_backend.main:app --host 0.0.0.0 --port 8000 --reload
```

Open **http://localhost:8000**.

#### Deploy with Docker (Render, Railway, Cloud Run, Fly.io)

```bash
docker build -f python_backend/Dockerfile -t cybershield-python .
docker run -p 8000:8000 -e GEMINI_API_KEY=your_key_here cybershield-python
```

---

### Option B: Run with the Node.js (Express + Vite) Dev Server

```bash
npm install
npm run dev
```

Open **http://localhost:3000**.

```bash
# Type-check and production build
npm run lint
npm run build
npm start
```

---

## 🔌 Backend API Overview

| Method | Endpoint | Runtime | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Python & Node | Backend health check |
| `POST` | `/api/verify-url` | Python & Node | SSRF-protected live DNS & HTTPS/TLS website verification |
| `POST` | `/api/analyze` | Python & Node | Optional Gemini contextual second opinion |
| `POST` | `/api/coach` | Python & Node | Optional Gemini Personal Cybersecurity Coach |
| `POST` | `/api/tts` | Python & Node | Optional English/Hindi WAV voice synthesis (with LRU cache) |
| `POST` | `/api/scan` | Python | Server-side transparent scam-detection rule evaluation |
| `POST` | `/api/check-upi` | Python | Server-side UPI VPA validation & impersonation check |

---

## 🔐 Security Considerations & Limitations

- **Server-Side Secret Isolation:** `GEMINI_API_KEY` is read exclusively on the backend and never exposed to client code.
- **SSRF Protection:** Both backends block `localhost`, `.local`, `.internal`, and private/reserved IPv4 & IPv6 ranges before and after DNS resolution.
- **Educational & Triage Scope:** Automated rules, live DNS/HTTPS checks, and AI assessments **do not guarantee fraud prevention** or detect every threat. Always verify financial requests through official channels and report cybercrime in India via **1930** or **cybercrime.gov.in**.
- **Local Browser Storage:** Fraud reports, scan history, community UPI entries, and learning progress are stored locally in `localStorage` rather than a hosted multi-user database; the Citizen/Reviewer role switch is a demonstration control rather than authenticated RBAC.

---

## 📸 Application Preview

Explore the live interface at [https://cybershieldweb.ai.studio](https://cybershieldweb.ai.studio).

*(Screenshot placeholders — add captures in `docs/screenshots/` as desired: Dashboard & Warp Carousel, Suspicious Checker & Live DNS Panel, Fraud Report Override Modal, Learning Suite, and Senior Citizen Mode.)*

---

## 🔮 Future Enhancements

- Hosted database persistence (PostgreSQL / Firestore) and authenticated multi-role access control.
- WHOIS/RDAP domain-age lookup and external phishing threat-intelligence feed integration.
- Additional regional Indian languages in Senior Citizen Mode.
- Exportable forensic PDF/JSON incident bundles and automated test suites.

---

## 🤝 Contributing

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Run `npm run lint`, `npm run build`, and `python3 -m py_compile python_backend/*.py` to verify changes.
3. Never commit API keys, secrets, or real victim PII.
4. Open a pull request describing your changes.

---

## 📄 License

> **Note:** No `LICENSE` file is currently committed to this repository. Add a `LICENSE` file (such as MIT or Apache-2.0) to define usage and distribution terms.

---

<p align="center">
  <strong>🛡️ CyberShield</strong><br/>
  Learn. Experience. Recognise. Protect.<br/><br/>
  <a href="https://cybershieldweb.ai.studio">Live Application</a> •
  <a href="https://github.com/prachimahajan192008/cybershieldweb">GitHub Repository</a>
</p>

<p align="center">
  <em>Building awareness today for a safer digital tomorrow.</em>
</p>
