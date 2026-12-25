import { analyzeContentWithRules } from '../engine/scamRules';
import { FraudReport, UpiCommunityEntry } from '../types';

export interface CheckerPreset {
  id: string;
  label: string;
  tag: string;
  contentType: 'sms' | 'email' | 'url' | 'whatsapp';
  content: string;
  hint: string;
}

export const CHECKER_PRESETS: CheckerPreset[] = [
  {
    id: 'gov-official-safe',
    label: 'Official Government Website (Safe)',
    tag: 'Verified .gov.in',
    contentType: 'url',
    content: 'https://www.incometax.gov.in',
    hint: 'Official Indian government portal (.gov.in) — verified Safe (0/100) via domain authority & live DNS/HTTPS check.',
  },
  {
    id: 'fake-gov-spoof',
    label: 'Fake Government Refund Website (Spoof)',
    tag: 'Fake Website',
    contentType: 'url',
    content: 'https://incometax-gov-refund-claim.com/verify-pan',
    hint: 'Fake website impersonating Income Tax India on an unofficial .com domain — flagged High Risk & fails live DNS verification.',
  },
  {
    id: 'false-positive-it',
    label: 'False-Positive Legitimate IT Alert',
    tag: 'Phase 2 Demo',
    contentType: 'email',
    content:
      'URGENT ACTION REQUIRED: IT Security Notice — Your campus account password expires within 24 hours. Please reset your expiring campus password immediately at https://portal.northbridge-univ.edu/account-security to avoid suspension.',
    hint: 'Legitimate institutional email that trips automated urgency & password rules — ideal for testing false-positive review.',
  },
  {
    id: 'kyc-phishing',
    label: 'Fake SBI KYC Phishing SMS',
    tag: 'High Risk Scam',
    contentType: 'sms',
    content:
      'Dear customer, your SBI YONO account will be blocked within 2 hours! Update your KYC immediately at http://sbi-kyc-update.xyz/verify and enter your OTP to prevent permanent freeze.',
    hint: 'Classic credential-harvesting phishing scam combining urgency, unencrypted HTTP, disposable .xyz TLD, and OTP request.',
  },
  {
    id: 'upi-cashback',
    label: 'UPI Collect Cashback Trap',
    tag: 'UPI Fraud',
    contentType: 'whatsapp',
    content:
      'Congratulations! You won Rs. 50,000 cashback reward. Approve the Rs. 499 UPI collect request from kyc-support@okaxis and enter your UPI PIN to receive funds immediately.',
    hint: 'Deceptive UPI collect fraud tricking victims into entering their UPI PIN under the pretext of receiving a reward.',
  },
  {
    id: 'shortened-courier',
    label: 'Ambiguous Courier Link',
    tag: 'Inconclusive Sample',
    contentType: 'sms',
    content:
      'India Post Delivery Notice: Parcel #DL88412 could not be delivered due to incomplete address. Confirm delivery slot within 12 hours at https://bit.ly/track-dl88412.',
    hint: 'Shortened URL hides the destination domain — often classified Inconclusive until full headers or link destination are verified.',
  },
  {
    id: 'safe-message',
    label: 'Routine Safe Message',
    tag: 'Low / Safe',
    contentType: 'whatsapp',
    content:
      'Hey team, the project sync has moved to 4:30 PM in Lab 3B. Please bring your slide deck notes.',
    hint: 'Everyday message with zero rule triggers.',
  },
];

export function createInitialFraudReports(): FraudReport[] {
  // 1. Flagged False Positive — Awaiting Reviewer Classification (Hero Phase 2 Demo)
  const fpContent =
    'URGENT ACTION REQUIRED: IT Security Notice — Your campus account password expires within 24 hours. Please reset your expiring campus password immediately at https://portal.northbridge-univ.edu/account-security to avoid suspension.';
  const fpAuto = {
    ...analyzeContentWithRules(fpContent, 'email'),
    id: 'SCAN-FP01',
    analyzedAt: '2026-12-08T08:15:00.000Z',
  };

  // 2. Already Reviewed & Cleared False Positive (Populates J.A.R.V.I.S. immediately)
  const clearedContent =
    'HDFC Bank Pre-Debit Alert: Your scheduled auto-debit mandate of Rs. 2,499 for SIP mutual fund will execute within 24 hours. Action required only if you wish to cancel via official HDFC NetBanking portal.';
  const clearedAuto = {
    ...analyzeContentWithRules(clearedContent, 'sms'),
    id: 'SCAN-JV02',
    analyzedAt: '2026-12-07T14:20:00.000Z',
  };

  // 3. Confirmed Suspicious Phishing Attack (Populates U.L.T.R.O.N.)
  const sbiContent =
    'Your SBI YONO account will be blocked within 2 hours! Complete your KYC immediately at http://sbi-kyc-update.xyz/verify and enter your OTP to avoid permanent freeze.';
  const sbiAuto = {
    ...analyzeContentWithRules(sbiContent, 'sms'),
    id: 'SCAN-UL03',
    analyzedAt: '2026-12-08T06:40:00.000Z',
  };

  // 4. Inconclusive Report — Kept Unresolved under U.L.T.R.O.N.
  const courierContent =
    'India Post Delivery Notice: Parcel #DL88412 could not be delivered due to incomplete address. Confirm delivery slot within 12 hours at https://bit.ly/track-dl88412.';
  const courierAuto = {
    ...analyzeContentWithRules(courierContent, 'sms'),
    id: 'SCAN-IN04',
    analyzedAt: '2026-12-08T07:10:00.000Z',
  };

  // 5. Pending High-Risk UPI Scam under U.L.T.R.O.N.
  const upiContent =
    'Congratulations! You won Rs. 50,000 cashback reward. Approve the Rs. 499 UPI collect request from kyc-support@okaxis and enter your UPI PIN to receive funds immediately.';
  const upiAuto = {
    ...analyzeContentWithRules(upiContent, 'whatsapp'),
    id: 'SCAN-UL05',
    analyzedAt: '2026-12-08T09:05:00.000Z',
  };

  return [
    {
      id: 'rep-fp-01',
      referenceId: 'CS-20261208-FP01',
      title: 'Campus Password Rotation Notice (Disputed Flag)',
      category: 'Phishing',
      contentType: 'email',
      content: fpContent,
      suspectedTarget: 'https://portal.northbridge-univ.edu/account-security',
      incidentDate: '2026-12-08',
      financialLoss: 0,
      reporterNote:
        'Initially reported after the rule-based checker scored it High/Suspicious, but colleagues confirmed it is our scheduled semester IT password reset.',
      status: 'Review Requested',
      automatedAnalysis: fpAuto,
      manualReview: {
        classification: 'pending',
        reviewerName: null,
        reason: '',
        reviewedAt: null,
        reviewRequested: true,
        reviewRequestReason:
          'This email points to our official HTTPS university domain (portal.northbridge-univ.edu). Requesting human review for potential automated false positive.',
        reviewRequestedAt: '2026-12-08T08:28:00.000Z',
      },
      auditTrail: [
        {
          id: 'aud-fp-1',
          actor: 'Rule Engine',
          role: 'Automated Engine',
          action: `Automated Flag (${fpAuto.score}/100 · ${fpAuto.verdict})`,
          note: `Matched ${fpAuto.triggeredRules.length} predefined JS rules: ${fpAuto.triggeredRules.map((r) => r.id).join(', ')}.`,
          timestamp: '2026-12-08T08:15:00.000Z',
        },
        {
          id: 'aud-fp-2',
          actor: 'Campus Reporter',
          role: 'Citizen',
          action: 'Submitted Fraud Report',
          note: 'Flagged message escalated from Suspicious Content Checker.',
          timestamp: '2026-12-08T08:18:00.000Z',
        },
        {
          id: 'aud-fp-3',
          actor: 'Campus Reporter',
          role: 'Citizen',
          action: 'Requested Manual Review (Suspected False Positive)',
          note: 'Verified official portal.northbridge-univ.edu URL; requesting analyst review to clear false positive.',
          timestamp: '2026-12-08T08:28:00.000Z',
        },
      ],
      createdAt: '2026-12-08T08:18:00.000Z',
      updatedAt: '2026-12-08T08:28:00.000Z',
    },
    {
      id: 'rep-jv-02',
      referenceId: 'CS-20261207-JV02',
      title: 'HDFC SIP Auto-Debit RBI Mandate Notice',
      category: 'Banking Scam',
      contentType: 'sms',
      content: clearedContent,
      suspectedTarget: 'Official Bank SMS Sender (AD-HDFCBK)',
      incidentDate: '2026-12-07',
      financialLoss: 0,
      reporterNote: 'Got worried by the 24-hour debit warning and checked it first.',
      status: 'Cleared (False Positive)',
      automatedAnalysis: clearedAuto,
      manualReview: {
        classification: 'legitimate',
        reviewerName: 'Analyst A. Deshmukh',
        reason:
          'Confirmed legitimate RBI-mandated 24-hour pre-debit notification. Contains zero external phishing URLs, no OTP/PIN solicitation, and matches verified DLT sender header AD-HDFCBK. Cleared from U.L.T.R.O.N. to J.A.R.V.I.S.',
        reviewedAt: '2026-12-07T15:05:00.000Z',
        reviewRequested: true,
        reviewRequestReason: 'No link in SMS and matches my real SIP amount of Rs. 2,499.',
        reviewRequestedAt: '2026-12-07T14:30:00.000Z',
      },
      auditTrail: [
        {
          id: 'aud-jv-1',
          actor: 'Rule Engine',
          role: 'Automated Engine',
          action: `Automated Flag (${clearedAuto.score}/100 · ${clearedAuto.verdict})`,
          note: `Triggered urgency + bank name + rupee amount rules.`,
          timestamp: '2026-12-07T14:20:00.000Z',
        },
        {
          id: 'aud-jv-2',
          actor: 'Analyst A. Deshmukh',
          role: 'Reviewer',
          action: 'Classified as Legitimate (Cleared)',
          note: 'Confirmed RBI pre-debit notification with no external link or credential harvest. Moved to J.A.R.V.I.S. Cleared Panel.',
          timestamp: '2026-12-07T15:05:00.000Z',
        },
      ],
      createdAt: '2026-12-07T14:22:00.000Z',
      updatedAt: '2026-12-07T15:05:00.000Z',
    },
    {
      id: 'rep-ul-03',
      referenceId: 'CS-20261208-UL03',
      title: 'SBI YONO Fake KYC Link (.xyz Domain)',
      category: 'Phishing',
      contentType: 'sms',
      content: sbiContent,
      suspectedTarget: 'hxxp://sbi-kyc-update.xyz/verify',
      incidentDate: '2026-12-08',
      financialLoss: 0,
      reporterNote: 'Received from an unknown 10-digit mobile number claiming my account would freeze.',
      status: 'Confirmed Suspicious',
      automatedAnalysis: sbiAuto,
      manualReview: {
        classification: 'suspicious',
        reviewerName: 'Analyst R. Kulkarni',
        reason:
          'Confirmed active credential-harvesting campaign. Unencrypted HTTP on a newly registered .xyz domain impersonating SBI YONO while soliciting OTPs.',
        reviewedAt: '2026-12-08T07:02:00.000Z',
        reviewRequested: false,
        reviewRequestReason: '',
        reviewRequestedAt: null,
      },
      auditTrail: [
        {
          id: 'aud-ul-1',
          actor: 'Rule Engine',
          role: 'Automated Engine',
          action: `Automated Flag (${sbiAuto.score}/100 · ${sbiAuto.verdict})`,
          note: 'Matched high-risk TLD, unencrypted HTTP, urgency, and OTP credential harvest rules.',
          timestamp: '2026-12-08T06:40:00.000Z',
        },
        {
          id: 'aud-ul-2',
          actor: 'Analyst R. Kulkarni',
          role: 'Reviewer',
          action: 'Classified as Suspicious (Confirmed Fraud)',
          note: 'Verified malicious lookalike domain; retained in U.L.T.R.O.N. active threat panel.',
          timestamp: '2026-12-08T07:02:00.000Z',
        },
      ],
      createdAt: '2026-12-08T06:45:00.000Z',
      updatedAt: '2026-12-08T07:02:00.000Z',
    },
    {
      id: 'rep-in-04',
      referenceId: 'CS-20261208-IN04',
      title: 'Shortened Courier Address Update Link',
      category: 'Online Shopping Fraud',
      contentType: 'sms',
      content: courierContent,
      suspectedTarget: 'hxxps://bit.ly/track-dl88412',
      incidentDate: '2026-12-08',
      financialLoss: 0,
      reporterNote: 'I am expecting a parcel this week, so unsure whether this shortened link is real.',
      status: 'Inconclusive — Unresolved',
      automatedAnalysis: courierAuto,
      manualReview: {
        classification: 'inconclusive',
        reviewerName: 'Analyst A. Deshmukh',
        reason:
          'Shortened bit.ly redirect was unavailable during sandbox inspection and sender SMS header was not attached. Keeping unresolved in U.L.T.R.O.N. until destination domain and dispatch proof are confirmed.',
        reviewedAt: '2026-12-08T07:45:00.000Z',
        reviewRequested: true,
        reviewRequestReason: 'I ordered books yesterday — please verify if this link is safe.',
        reviewRequestedAt: '2026-12-08T07:15:00.000Z',
      },
      auditTrail: [
        {
          id: 'aud-in-1',
          actor: 'Rule Engine',
          role: 'Automated Engine',
          action: `Automated Flag (${courierAuto.score}/100 · ${courierAuto.verdict})`,
          note: 'Matched URL shortener, urgency deadline, and courier brand mention.',
          timestamp: '2026-12-08T07:10:00.000Z',
        },
        {
          id: 'aud-in-2',
          actor: 'Analyst A. Deshmukh',
          role: 'Reviewer',
          action: 'Classified as Inconclusive (Remains Unresolved)',
          note: 'Insufficient sender metadata to clear safely; retained under U.L.T.R.O.N. unresolved queue.',
          timestamp: '2026-12-08T07:45:00.000Z',
        },
      ],
      createdAt: '2026-12-08T07:12:00.000Z',
      updatedAt: '2026-12-08T07:45:00.000Z',
    },
    {
      id: 'rep-ul-05',
      referenceId: 'CS-20261208-UL05',
      title: 'WhatsApp Rs. 50,000 Cashback UPI Collect Scam',
      category: 'UPI Fraud',
      contentType: 'whatsapp',
      content: upiContent,
      suspectedTarget: 'kyc-support@okaxis',
      incidentDate: '2026-12-08',
      financialLoss: 499,
      reporterNote: 'Scammer sent a collect request claiming Rs. 499 is a refundable verification fee.',
      status: 'Submitted',
      automatedAnalysis: upiAuto,
      manualReview: {
        classification: 'pending',
        reviewerName: null,
        reason: '',
        reviewedAt: null,
        reviewRequested: false,
        reviewRequestReason: '',
        reviewRequestedAt: null,
      },
      auditTrail: [
        {
          id: 'aud-ul5-1',
          actor: 'Rule Engine',
          role: 'Automated Engine',
          action: `Automated Flag (${upiAuto.score}/100 · ${upiAuto.verdict})`,
          note: 'Matched UPI PIN-to-receive trap, reward lure, and financial amount rules.',
          timestamp: '2026-12-08T09:05:00.000Z',
        },
        {
          id: 'aud-ul5-2',
          actor: 'Citizen Reporter',
          role: 'Citizen',
          action: 'Submitted Fraud Report',
          note: 'Reported Rs. 499 debit attempt via WhatsApp cashback trap.',
          timestamp: '2026-12-08T09:07:00.000Z',
        },
      ],
      createdAt: '2026-12-08T09:07:00.000Z',
      updatedAt: '2026-12-08T09:07:00.000Z',
    },
  ];
}

export const INITIAL_UPI_COMMUNITY_ENTRIES: UpiCommunityEntry[] = [
  {
    id: 'upi-1',
    upiId: 'kyc-support@okaxis',
    maskedUpiId: 'kyc***t@okaxis',
    tactic: 'Fake Cashback / Refund Collect Request',
    verificationTier: 'moderator_reviewed',
    reportCount: 14,
    summary: 'Repeatedly used in WhatsApp cashback traps asking victims to approve Rs. 499 collect requests.',
    updatedAt: '2026-12-08',
  },
  {
    id: 'upi-2',
    upiId: 'customercare.refund@ybl',
    maskedUpiId: 'cus***d@ybl',
    tactic: 'Poisoned Search-Engine Helpline Scam',
    verificationTier: 'officially_verified',
    reportCount: 31,
    summary: 'Impersonates courier and banking helplines to request verification transfers.',
    updatedAt: '2026-12-07',
  },
  {
    id: 'upi-3',
    upiId: 'merchant.demo@okicici',
    maskedUpiId: 'mer***o@okicici',
    tactic: 'Unverified Single User Submission',
    verificationTier: 'user_submitted',
    reportCount: 1,
    summary: 'Single unverified user note awaiting moderator corroboration — not confirmed fraudulent.',
    updatedAt: '2026-12-08',
  },
];
