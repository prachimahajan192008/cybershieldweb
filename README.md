# 🛡️ CyberShield

### Learn. Experience. Recognise. Protect.

\<p align="center">   \<strong>A Smarter Approach to Cyber Safety and Digital Trust\</strong> \</p>

\<p align="center">   \<a href="[https://cybershieldweb.ai.studio](https://cybershieldweb.ai.studio)">🌐 Live Demo\</a> •   \<a href="[https://github.com/prachimahajan192008/cybershieldweb](https://github.com/prachimahajan192008/cybershieldweb)">💻 GitHub Repository\</a> \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react\&logoColor=black)" alt="React"/>   \<img src="[https://img.shields.io/badge/TypeScript-Type_Safe-3178C6?logo=typescript&logoColor=white](https://img.shields.io/badge/TypeScript-Type_Safe-3178C6?logo=typescript\&logoColor=white)" alt="TypeScript"/>   \<img src="[https://img.shields.io/badge/Vite-Build_Tool-646CFF?logo=vite&logoColor=white](https://img.shields.io/badge/Vite-Build_Tool-646CFF?logo=vite\&logoColor=white)" alt="Vite"/>   \<img src="[https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs\&logoColor=white)" alt="Node.js"/>   \<img src="[https://img.shields.io/badge/Express-Framework-000000?logo=express&logoColor=white](https://img.shields.io/badge/Express-Framework-000000?logo=express\&logoColor=white)" alt="Express"/>   \<img src="[https://img.shields.io/badge/Google_Gemini-AI-8E75B2](https://img.shields.io/badge/Google_Gemini-AI-8E75B2)" alt="Google Gemini"/> \</p>

---

## 📌 Overview

CyberShield is a full-stack cybersecurity and digital trust platform designed to help individuals recognise potential online threats, evaluate suspicious digital interactions, and develop safer internet habits.

The platform brings together rule-based scam detection, AI-assisted contextual analysis, URL verification, UPI handle inspection, fraud reporting, and interactive cybersecurity education.

It also promotes accessibility through a bilingual English and Hindi voice-guided Senior Citizen Mode.

**Our mission is to make digital safety understandable, accessible, and practical for everyone.**

## 🌐 Live Application

Experience CyberShield:

[**Launch Live Application**](https://cybershieldweb.ai.studio)

[**Explore GitHub Repository**](https://github.com/prachimahajan192008/cybershieldweb)

## 🚨 Problem Statement

The increasing use of digital payments, online communication, and internet-based services has created new opportunities for cybercriminals.

Common digital threats include:

- Phishing links disguised as legitimate websites.
- Fraudulent messages and impersonation attempts.
- Suspicious UPI payment requests.
- Fake customer support interactions.
- Social engineering and urgency-based manipulation.
- Limited awareness of cybersecurity risks.

CyberShield addresses these challenges by combining accessible security-assistance tools with practical cybersecurity education.

## 🎯 Objectives

- Improve awareness of online scams and phishing techniques.
- Help users evaluate suspicious digital content.
- Provide understandable explanations of potential threat indicators.
- Support URL and website verification.
- Encourage safer digital payment practices.
- Make cybersecurity education interactive.
- Improve accessibility through bilingual voice guidance.

## ✨ Key Features

| Feature                    | Description                                                   |
| -------------------------- | ------------------------------------------------------------- |
| 🔍 Scam Detection          | Rule-based analysis of suspicious messages and content.       |
| 🤖 AI-Assisted Analysis    | Contextual evaluation using Google Gemini.                    |
| 🌐 URL Verification        | DNS, HTTPS and TLS checks for website assessment.             |
| 💳 UPI Inspection          | Inspection of UPI handles for potential warning indicators.   |
| 🚨 Fraud Reporting         | Reporting functionality for suspicious digital activities.    |
| ⚖️ False-Positive Review   | Contextual review of potentially incorrect detection results. |
| 🎮 Phishing Awareness Labs | Interactive cybersecurity learning experiences.               |
| 🗣️ Senior Citizen Mode    | English and Hindi voice-guided assistance.                    |
| 🧠 Cybersecurity Coach     | AI-assisted cybersecurity learning recommendations.           |

## 🔍 Feature Highlights

### 1. Intelligent Scam Detection

Uses transparent rule-based analysis to identify potential scam indicators in:

- URLs
- Emails
- SMS messages
- WhatsApp messages
- Social media content

Provides understandable insights based on suspicious patterns and triggered detection rules.

### 2. AI-Assisted Contextual Analysis

Integrates Google Gemini to provide additional contextual assessments of suspicious content.

The analysis can consider message content, detection results, triggered rules, and recommended verification steps.

### 3. Live URL Verification

Examines website accessibility and domain-related security signals through:

- URL normalisation.
- Hostname extraction.
- DNS resolution checks.
- HTTPS reachability checks.
- TLS verification.
- HTTP response status.
- Trusted-domain classification indicators.

HTTPS availability alone does not guarantee that a website is legitimate.

### 4. UPI Handle Inspection

Helps users inspect UPI identifiers for potential warning signs and encourages independent verification before completing digital payments.

### 5. Fraud Reporting and False-Positive Review

Provides functionality for reporting suspicious activities and reviewing potentially incorrect detection results.

### 6. Gamified Phishing Awareness Labs

Interactive learning activities help users practise:

- Recognising suspicious links.
- Identifying phishing indicators.
- Understanding social engineering.
- Evaluating suspicious communication.
- Developing safer browsing habits.

### 7. Bilingual Senior Citizen Mode

Provides English and Hindi voice-guided cybersecurity assistance to make digital safety more accessible to senior citizens and less technically experienced users.

### 8. Personal Cybersecurity Coach

Provides AI-assisted learning guidance based on cybersecurity learning activities and progress.

## ⚙️ Application Workflow

```mermaid
flowchart TD
    A[User Opens CyberShield] --> B[Select Feature]
    B --> C{Feature Selection}

    C --> D[Scam Detection]
    C --> E[URL Verification]
    C --> F[UPI Inspection]
    C --> G[Cybersecurity Learning]

    D --> H[Rule-Based Analysis]
    H --> I[Potential Threat Indicators]
    I --> J[AI Contextual Assessment]

    E --> K[DNS and HTTPS Checks]
    F --> L[UPI Inspection]
    G --> M[Interactive Learning]

    J --> N[Security Guidance]
    K --> N
    L --> N
    M --> O[Improved Cyber Awareness]
```

## 🏗️ System Architecture

```mermaid
flowchart TB
    U[User] --> FE[React Frontend]

    FE --> API[Express Backend]
    FE --> RULES[Rule-Based Analysis]

    API --> VALID[Zod Validation]

    VALID --> GEMINI[Gemini Integration]
    VALID --> URL[URL Verification]
    VALID --> VOICE[Voice Services]
    VALID --> COACH[Cybersecurity Coach]

    RULES --> RESULT[Analysis Results]
    GEMINI --> RESULT
    URL --> RESULT
    VOICE --> RESULT
    COACH --> RESULT

    RESULT --> FE
```

## 🛠️ Technology Stack

| Technology    | Purpose                       |
| ------------- | ----------------------------- |
| React         | Frontend development          |
| TypeScript    | Type-safe development         |
| Vite          | Development and build tooling |
| Node.js       | Backend runtime               |
| Express.js    | Backend API development       |
| Google Gemini | AI-assisted capabilities      |
| Zod           | Request validation            |
| Tailwind CSS  | Interface styling             |
| Lucide React  | Icons                         |
| Motion        | UI animations                 |
| Recharts      | Data visualisation            |

## 📂 Project Structure

```text
cybershieldweb/
│
├── public/
│   └── assets/
│       └── aistudio/
│
├── src/
│   └── Frontend source code
│
├── .env.example
├── .gitignore
├── bun.lock
├── index.html
├── metadata.json
├── package.json
├── server.ts
├── tsconfig.json
└── vite.config.ts
```

## 🚀 Getting Started

### Prerequisites

- Node.js
- Bun
- Git
- Visual Studio Code or another code editor

### 1. Clone the Repository

```bash
git clone https://github.com/prachimahajan192008/cybershieldweb.git
```

### 2. Navigate to the Project

```bash
cd cybershieldweb
```

### 3. Install Dependencies

```bash
bun install
```

### 4. Configure the Local Environment

Configure the application locally using the environment configuration supplied with the project.

Keep all credentials and private configuration exclusively in your local environment. Never commit sensitive configuration files to the public repository.

### 5. Start the Development Server

```bash
bun run dev
```

### 6. Build the Application

```bash
bun run build
```

### 7. Start the Production Server

```bash
bun run start
```

Refer to the repository configuration for the exact runtime requirements and available scripts.

## 🔌 Backend API Overview

| Method | Endpoint          | Purpose                   |
| ------ | ----------------- | ------------------------- |
| GET    | `/api/health`     | Backend health check      |
| POST   | `/api/tts`        | Voice-guidance generation |
| POST   | `/api/analyze`    | Contextual analysis       |
| POST   | `/api/coach`      | Cybersecurity coaching    |
| POST   | `/api/verify-url` | URL verification          |

## 🔐 Security Considerations

CyberShield is intended to provide cybersecurity assistance and educational guidance.

- Detection results should not be treated as absolute proof of fraud.
- AI-generated assessments may occasionally be inaccurate.
- HTTPS does not guarantee website authenticity.
- Never share OTPs, passwords, PINs, or sensitive financial information with unknown parties.
- Verify suspicious payment requests independently.
- Keep private credentials and configuration outside public source control.

CyberShield does not replace professional cybersecurity investigations or official cybercrime reporting services.

## 📸 Application Preview

Explore the application to experience its interface and features.

\<p align="center">
&#x20; \<a href="[https://cybershieldweb.ai.studio](https://cybershieldweb.ai.studio)">
&#x20;   \<strong>🚀 Explore CyberShield\</strong>
&#x20; \</a>
\</p>

Additional application screenshots can be included here.

## 🔮 Future Enhancements

- Expanded phishing and scam detection capabilities.
- Enhanced domain reputation intelligence.
- Improved UPI fraud intelligence.
- Additional multilingual accessibility.
- More interactive cybersecurity simulations.
- Expanded security awareness modules.
- Enhanced reporting and analytical dashboards.

## 🎓 Technical Highlights

The project demonstrates practical implementation of:

- Full-stack web development.
- React and TypeScript.
- REST API development.
- Express.js backend architecture.
- AI integration.
- Rule-based security analysis.
- DNS and HTTPS verification.
- Schema-based request validation.
- Text-to-speech integration.
- Accessibility-focused UI development.

## 🤝 Contributing

Contributions and constructive feedback are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test the implementation.
5. Submit a pull request with a clear description.

Please follow secure development practices and ensure that no private credentials or sensitive information are included in contributions.

## 📄 License

The project's licensing terms should be established through an appropriate license file in the repository.

---

\<p align="center">
&#x20; \<strong>🛡️ CyberShield\</strong>
&#x20; \<br/>
&#x20; Learn. Experience. Recognise. Protect.
&#x20; \<br/>\<br/>
&#x20; \<a href="[https://cybershieldweb.ai.studio](https://cybershieldweb.ai.studio)">Live Application\</a> •
&#x20; \<a href="[https://github.com/prachimahajan192008/cybershieldweb](https://github.com/prachimahajan192008/cybershieldweb)">GitHub Repository\</a>
\</p>

\<p align="center">
&#x20; \<i>Building awareness today for a safer digital tomorrow.\</i>
\</p>
