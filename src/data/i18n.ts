import { Language } from '../types';

export const UI_COPY: Record<
  Language,
  {
    brand: string;
    navProtocol: string;
    navChecker: string;
    navReports: string;
    navUpi: string;
    navAcademy: string;
    ctaScan: string;
    roleCitizen: string;
    roleReviewer: string;
    helplineShort: string;
    protocolTitle: string;
    protocolSubtitle: string;
    jarvisTitle: string;
    jarvisSubtitle: string;
    ultronTitle: string;
    ultronSubtitle: string;
    overallThreat: string;
    autoVsManual: string;
    demoFlowBtn: string;
    resetDemoBtn: string;
  }
> = {
  en: {
    brand: 'CyberShield',
    navProtocol: 'Defence Protocol',
    navChecker: 'Content Checker',
    navReports: 'Fraud Reports',
    navUpi: 'UPI Safety',
    navAcademy: 'Awareness Academy',
    ctaScan: 'Scan Content',
    roleCitizen: 'Citizen View',
    roleReviewer: 'Reviewer Mode',
    helplineShort: 'Emergency Financial Fraud Helpline: Call 1930 or report at cybercrime.gov.in',
    protocolTitle: 'J.A.R.V.I.S. vs U.L.T.R.O.N. — Digital Defence Protocol',
    protocolSubtitle:
      'Compare transparent automated rule classifications against authoritative human review. Cleared false positives move to J.A.R.V.I.S.; suspicious, pending, and inconclusive cases remain under U.L.T.R.O.N.',
    jarvisTitle: 'J.A.R.V.I.S. — Reviewed & Cleared',
    jarvisSubtitle: 'Verified legitimate content and cleared automated false positives',
    ultronTitle: 'U.L.T.R.O.N. — Suspicious & Unresolved',
    ultronSubtitle: 'Confirmed threats, pending reviews, and inconclusive reports',
    overallThreat: 'Overall Threat Indicator',
    autoVsManual: 'Automated vs. Manual Review Outcomes',
    demoFlowBtn: 'Inspect False-Positive Demo Case',
    resetDemoBtn: 'Reset Sample Data',
  },
  hi: {
    brand: 'CyberShield',
    navProtocol: 'डिफेंस प्रोटोकॉल',
    navChecker: 'संदिग्ध सामग्री जांच',
    navReports: 'फ्रॉड रिपोर्ट्स',
    navUpi: 'UPI सुरक्षा',
    navAcademy: 'जागरूकता अकादमी',
    ctaScan: 'सामग्री जांचें',
    roleCitizen: 'नागरिक दृश्य',
    roleReviewer: 'समीक्षक मोड',
    helplineShort: 'आपातकालीन वित्तीय धोखाधड़ी हेल्पलाइन: 1930 पर कॉल करें या cybercrime.gov.in पर रिपोर्ट करें',
    protocolTitle: 'J.A.R.V.I.S. बनाम U.L.T.R.O.N. — डिजिटल डिफेंस प्रोटोकॉल',
    protocolSubtitle:
      'स्वचालित नियम जांच और मानव समीक्षा की पारदर्शी तुलना। सत्यापित वैध संदेश J.A.R.V.I.S. में जाते हैं; संदिग्ध, लंबित और अनिर्णीत मामले U.L.T.R.O.N. में रहते हैं।',
    jarvisTitle: 'J.A.R.V.I.S. — समीक्षित एवं सुरक्षित',
    jarvisSubtitle: 'सत्यापित वैध संदेश और क्लियर किए गए फॉल्स पॉजिटिव',
    ultronTitle: 'U.L.T.R.O.N. — संदिग्ध एवं अनसुलझे',
    ultronSubtitle: 'पुष्ट खतरे, लंबित समीक्षा और अनिर्णीत रिपोर्ट्स',
    overallThreat: 'समग्र खतरा संकेतक',
    autoVsManual: 'स्वचालित बनाम मानव समीक्षा परिणाम',
    demoFlowBtn: 'फॉल्स-पॉजिटिव डेमो केस देखें',
    resetDemoBtn: 'डेमो डेटा रीसेट करें',
  },
};

export function formatShortDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return iso;
  }
}
