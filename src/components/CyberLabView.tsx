import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Fingerprint,
  Globe,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Unlock,
} from 'lucide-react';
import { LabId, LabProgressRecord } from '../types';
import {
  CyberProgressBar,
  EducationalDemoNotice,
  SpotlightCard,
} from './ui/CyberUI';

interface CyberLabViewProps {
  labRecords: LabProgressRecord[];
  onCompleteLab: (record: LabProgressRecord) => void;
}

interface UrlSample {
  id: string;
  label: string;
  protocol: string;
  subdomain: string;
  rootDomain: string;
  tld: string;
  path: string;
  isPhishing: boolean;
  explanation: string;
}

const URL_SAMPLES: UrlSample[] = [
  {
    id: 'url-1',
    label: 'Case 1: Bank KYC SMS Link',
    protocol: 'https://',
    subdomain: 'sbi-kyc-update.',
    rootDomain: 'verify-alert-in',
    tld: '.xyz',
    path: '/login/otp',
    isPhishing: true,
    explanation:
      'Phishing! "sbi-kyc-update" is only a subdomain. The real owner is "verify-alert-in.xyz", an unofficial cheap domain.',
  },
  {
    id: 'url-2',
    label: 'Case 2: Income Tax Filing Portal',
    protocol: 'https://',
    subdomain: 'www.',
    rootDomain: 'incometax',
    tld: '.gov.in',
    path: '/iec/foportal/',
    isPhishing: false,
    explanation:
      'Legitimate! Uses HTTPS and the restricted official Indian government domain ".gov.in" under "incometax.gov.in".',
  },
  {
    id: 'url-3',
    label: 'Case 3: UPI Cashback Claim',
    protocol: 'http://',
    subdomain: 'paytm.',
    rootDomain: 'cashback-claim',
    tld: '.top',
    path: '/upi-collect?amt=4999',
    isPhishing: true,
    explanation:
      'Phishing! Unencrypted HTTP, deceptive "paytm" subdomain, fake ".top" domain, and a suspicious collect query string.',
  },
  {
    id: 'url-4',
    label: 'Case 4: Google Account Sign-In',
    protocol: 'https://',
    subdomain: 'accounts.',
    rootDomain: 'google',
    tld: '.com',
    path: '/signin/v2/identifier',
    isPhishing: false,
    explanation:
      'Legitimate! The true root domain right before the first slash is "google.com" over HTTPS.',
  },
  {
    id: 'url-5',
    label: 'Case 5: Festival Prize Checkout',
    protocol: 'https://',
    subdomain: 'amazon-in-prize.',
    rootDomain: 'secure-checkout',
    tld: '.co',
    path: '/claim-now',
    isPhishing: true,
    explanation:
      'Phishing! Brand spoofing inside a hyphenated subdomain pointing to an unrelated domain "secure-checkout.co".',
  },
];

interface FootprintClue {
  id: string;
  platform: string;
  postText: string;
  exposedData: string;
  attackerExploit: string;
  privacyFix: string;
}

const FOOTPRINT_CLUES: FootprintClue[] = [
  {
    id: 'fp-1',
    platform: 'Public Photo Caption',
    postText: '"Happy 5th birthday to my golden retriever Bruno! Best buddy ever."',
    exposedData: 'Pet Name ("Bruno")',
    attackerExploit:
      'Used to guess bank/email password reset questions ("What is your first pet’s name?") or build custom password lists like Bruno@2021.',
    privacyFix: 'Use random fictional answers for security questions and keep personal albums friends-only.',
  },
  {
    id: 'fp-2',
    platform: 'Birthday Story Highlight',
    postText: '"Turning 22 today — 14 July! Thank you everyone for the wishes!"',
    exposedData: 'Exact Date of Birth (14 July 2004)',
    attackerExploit:
      'Combined with full name to impersonate you on customer-care KYC verification calls or guess PINs/passwords containing 1407.',
    privacyFix: 'Hide birth year and full birthday from public social media profiles.',
  },
  {
    id: 'fp-3',
    platform: 'Campus Selfie',
    postText: 'Photo shows college ID lanyard with Roll No. 22CS048 and department name clearly visible.',
    exposedData: 'Institution + Student ID',
    attackerExploit:
      'Enables hyper-convincing spear-phishing emails pretending to be the college exam cell demanding an urgent fee transfer.',
    privacyFix: 'Blur or remove ID cards, boarding passes, and documents before posting photos.',
  },
  {
    id: 'fp-4',
    platform: 'Live Location Check-in',
    postText: '"Boarding flight to Goa for 6 days! House is completely empty till Sunday."',
    exposedData: 'Real-time travel window',
    attackerExploit:
      'Signals physical absence and creates a pretext for "urgent family travel emergency" scams targeting relatives.',
    privacyFix: 'Post travel photos AFTER returning home and disable public live geotagging.',
  },
  {
    id: 'fp-5',
    platform: 'Public Profile Bio',
    postText: '"Collabs: riya.nair2004@mail-demo.example | Support my art: riyanair@okaxis"',
    exposedData: 'Personal Email + Active UPI VPA',
    attackerExploit:
      'Scammers send targeted UPI Collect Requests disguised as "brand sponsorship payments" alongside spoofed emails.',
    privacyFix: 'Use a separate business email for public inquiries and never expose personal primary accounts.',
  },
];

interface AppPermissionItem {
  id: string;
  name: string;
  necessary: boolean;
  reason: string;
}

const FICTIONAL_APPS: Array<{
  id: string;
  name: string;
  category: string;
  source: string;
  permissions: AppPermissionItem[];
}> = [
  {
    id: 'app-torch',
    name: 'BrightTorch LED Flashlight (Fictional)',
    category: 'Basic Utility',
    source: 'Unverified Third-Party Link',
    permissions: [
      {
        id: 'p1',
        name: 'Camera Flash / LED Hardware',
        necessary: true,
        reason: 'Necessary — Android controls the rear LED flash through the camera flash API.',
      },
      {
        id: 'p2',
        name: 'Read SMS Messages',
        necessary: false,
        reason: 'Excessive & High Risk — A flashlight never needs SMS access; spyware uses this to steal bank OTPs.',
      },
      {
        id: 'p3',
        name: 'Read Contacts List',
        necessary: false,
        reason: 'Excessive — Harvesting contacts enables spam forwarding and social-engineering scams.',
      },
      {
        id: 'p4',
        name: 'Precise Background GPS Location',
        necessary: false,
        reason: 'Excessive — Tracking your 24/7 location has nothing to do with turning on a torch.',
      },
    ],
  },
  {
    id: 'app-loan',
    name: 'QuickRupee Instant Loan APK (Fictional)',
    category: 'Unverified Lending App',
    source: 'Forwarded WhatsApp APK',
    permissions: [
      {
        id: 'p5',
        name: 'Internet Access',
        necessary: true,
        reason: 'Necessary — Online financial apps require network access to communicate with servers.',
      },
      {
        id: 'p6',
        name: 'Accessibility Service Control',
        necessary: false,
        reason: 'Excessive & Critical Risk — Malicious apps abuse Accessibility Service to read UPI PINs and click Approve invisibly.',
      },
      {
        id: 'p7',
        name: 'Call Logs & Full Contact Book',
        necessary: false,
        reason: 'Excessive — Predatory loan apps exfiltrate contacts to harass family members and coworkers.',
      },
      {
        id: 'p8',
        name: 'Full Photo & Media Gallery',
        necessary: false,
        reason: 'Excessive — Unregulated apps abuse gallery access for extortion and morphed-image blackmail.',
      },
    ],
  },
];

function evaluatePassword(pw: string) {
  const length = pw.length;
  const hasLower = /[a-z]/.test(pw);
  const hasUpper = /[A-Z]/.test(pw);
  const hasDigit = /\d/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);

  let pool = 0;
  if (hasLower) pool += 26;
  if (hasUpper) pool += 26;
  if (hasDigit) pool += 10;
  if (hasSymbol) pool += 32;

  const entropyBits =
    length > 0 && pool > 0 ? Math.round(length * Math.log2(pool)) : 0;

  const weaknesses: string[] = [];
  if (length < 12) weaknesses.push('Shorter than 12 characters — aim for 14+ characters.');
  if (/password|qwerty|admin|123456|india|welcome|login/i.test(pw)) {
    weaknesses.push('Contains a common dictionary word or keyboard sequence cracked instantly.');
  }
  if (/(19|20)\d{2}/.test(pw)) {
    weaknesses.push('Contains a 4-digit year pattern often guessed from public profiles.');
  }
  if (/(.)\1{2,}/.test(pw)) {
    weaknesses.push('Contains repeated characters (e.g. "aaa" or "111").');
  }
  if (!hasUpper || !hasLower) weaknesses.push('Mix uppercase and lowercase letters.');
  if (!hasDigit) weaknesses.push('Add numbers or extra passphrase words.');
  if (!hasSymbol && length < 16) weaknesses.push('Add symbols or increase length to 16+ characters.');

  let effectiveEntropy = entropyBits;
  if (/password|qwerty|admin|123456/i.test(pw)) {
    effectiveEntropy = Math.min(effectiveEntropy, 24);
  }

  let verdict = 'Enter a fictional sample password';
  let crackTime = '—';
  let strengthPct = 0;
  let tone: 'sky' | 'emerald' | 'amber' | 'rose' = 'sky';

  if (length > 0) {
    strengthPct = Math.min(100, Math.round((effectiveEntropy / 85) * 100));
    if (effectiveEntropy < 35) {
      verdict = 'Very Weak';
      crackTime = 'Instantly (< 1 second)';
      tone = 'rose';
    } else if (effectiveEntropy < 55) {
      verdict = 'Moderate — Vulnerable to fast GPU rigs';
      crackTime = 'Hours to a few days';
      tone = 'amber';
    } else if (effectiveEntropy < 75) {
      verdict = 'Strong';
      crackTime = 'Years to decades';
      tone = 'sky';
    } else {
      verdict = 'Very Strong Passphrase';
      crackTime = 'Centuries+ (offline brute force)';
      tone = 'emerald';
    }
  }

  return {
    length,
    hasLower,
    hasUpper,
    hasDigit,
    hasSymbol,
    entropyBits: effectiveEntropy,
    weaknesses,
    verdict,
    crackTime,
    strengthPct,
    tone,
  };
}

function caesarTransform(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch >= 'a' ? 97 : 65;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

function xorEncodeBase64(text: string, key: string): string {
  if (!text) return '';
  const k = key || 'K';
  let out = '';
  for (let i = 0; i < text.length; i++) {
    out += String.fromCharCode(text.charCodeAt(i) ^ k.charCodeAt(i % k.length));
  }
  try {
    return btoa(unescape(encodeURIComponent(out)));
  } catch {
    return btoa(out);
  }
}

function xorDecodeBase64(b64: string, key: string): string {
  if (!b64) return '';
  const k = key || 'K';
  try {
    const raw = decodeURIComponent(escape(atob(b64)));
    let out = '';
    for (let i = 0; i < raw.length; i++) {
      out += String.fromCharCode(raw.charCodeAt(i) ^ k.charCodeAt(i % k.length));
    }
    return out;
  } catch {
    return '[Unreadable gibberish — wrong key or invalid input]';
  }
}

export const CyberLabView: React.FC<CyberLabViewProps> = ({
  labRecords,
  onCompleteLab,
}) => {
  const [activeLab, setActiveLab] = useState<LabId>('password-lab');

  // Lab A: Password Strength
  const [samplePw, setSamplePw] = useState('Rohan@1998');
  const [testedCount, setTestedCount] = useState(1);
  const pwEval = useMemo(() => evaluatePassword(samplePw), [samplePw]);

  // Lab B: URL Dissector
  const [urlIndex, setUrlIndex] = useState(0);
  const [selectedSegment, setSelectedSegment] = useState<
    'protocol' | 'subdomain' | 'rootDomain' | 'tld' | 'path'
  >('rootDomain');
  const [urlVerdicts, setUrlVerdicts] = useState<Record<string, boolean>>({});
  const activeUrl = URL_SAMPLES[urlIndex];

  // Lab C: Digital Footprint
  const [discoveredClues, setDiscoveredClues] = useState<string[]>([]);

  // Lab D: Encryption Lab
  const [cipherMode, setCipherMode] = useState<'caesar' | 'xor'>('caesar');
  const [plainInput, setPlainInput] = useState('Meet at Sector 14 library at 5 PM');
  const [caesarShift, setCaesarShift] = useState(7);
  const [xorKey, setXorKey] = useState('SHIELD');
  const [wrongKeyTest, setWrongKeyTest] = useState(false);
  const [cryptoQuizChoice, setCryptoQuizChoice] = useState<number | null>(null);

  // Lab E: App Permission Checker
  const [selectedAppIdx, setSelectedAppIdx] = useState(0);
  const [permChoices, setPermChoices] = useState<Record<string, 'necessary' | 'excessive'>>({});
  const [permSubmitted, setPermSubmitted] = useState(false);

  const completedLabIds = useMemo(
    () => new Set(labRecords.map((r) => r.labId)),
    [labRecords]
  );

  const labTabs: Array<{
    id: LabId;
    title: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'password-lab', title: 'Password Strength Lab', icon: KeyRound },
    { id: 'url-lab', title: 'Phishing URL Lab', icon: Globe },
    { id: 'footprint-lab', title: 'Digital Footprint Lab', icon: Fingerprint },
    { id: 'encryption-lab', title: 'Encryption Lab', icon: Lock },
    { id: 'permission-lab', title: 'App Permission Checker', icon: Smartphone },
  ];

  const handleLogPasswordLab = () => {
    const score = pwEval.entropyBits >= 65 ? 100 : 80;
    onCompleteLab({
      labId: 'password-lab',
      topic: 'Password Security',
      score,
      xpEarned: 35,
      completedAt: new Date().toISOString(),
    });
  };

  const handleUrlGuess = (guessPhishing: boolean) => {
    const next = {
      ...urlVerdicts,
      [activeUrl.id]: guessPhishing === activeUrl.isPhishing,
    };
    setUrlVerdicts(next);
    if (Object.keys(next).length === URL_SAMPLES.length) {
      const correctCount = Object.values(next).filter(Boolean).length;
      const score = Math.round((correctCount / URL_SAMPLES.length) * 100);
      onCompleteLab({
        labId: 'url-lab',
        topic: 'Phishing',
        score,
        xpEarned: 45,
        completedAt: new Date().toISOString(),
      });
    }
  };

  const handleRevealClue = (clueId: string) => {
    if (discoveredClues.includes(clueId)) return;
    const next = [...discoveredClues, clueId];
    setDiscoveredClues(next);
    if (next.length === FOOTPRINT_CLUES.length) {
      onCompleteLab({
        labId: 'footprint-lab',
        topic: 'Privacy & Permissions',
        score: 100,
        xpEarned: 40,
        completedAt: new Date().toISOString(),
      });
    }
  };

  const cipherText = useMemo(() => {
    if (cipherMode === 'caesar') return caesarTransform(plainInput, caesarShift);
    return xorEncodeBase64(plainInput, xorKey);
  }, [cipherMode, plainInput, caesarShift, xorKey]);

  const decryptedText = useMemo(() => {
    if (cipherMode === 'caesar') {
      const decryptShift = wrongKeyTest ? caesarShift + 4 : caesarShift;
      return caesarTransform(cipherText, -decryptShift);
    }
    const decryptKey = wrongKeyTest ? `${xorKey}X` : xorKey;
    return xorDecodeBase64(cipherText, decryptKey);
  }, [cipherMode, cipherText, caesarShift, xorKey, wrongKeyTest]);

  const handleCryptoQuiz = (choice: number) => {
    setCryptoQuizChoice(choice);
    const isCorrect = choice === 1;
    onCompleteLab({
      labId: 'encryption-lab',
      topic: 'Safe Online Behaviour',
      score: isCorrect ? 100 : 60,
      xpEarned: 40,
      completedAt: new Date().toISOString(),
    });
  };

  const allPermissions = useMemo(
    () => FICTIONAL_APPS.flatMap((a) => a.permissions),
    []
  );
  const currentApp = FICTIONAL_APPS[selectedAppIdx];

  const handleEvaluatePermissions = () => {
    setPermSubmitted(true);
    let correct = 0;
    for (const p of allPermissions) {
      const chosen = permChoices[p.id];
      if ((p.necessary && chosen === 'necessary') || (!p.necessary && chosen === 'excessive')) {
        correct++;
      }
    }
    const score = Math.round((correct / allPermissions.length) * 100);
    onCompleteLab({
      labId: 'permission-lab',
      topic: 'Privacy & Permissions',
      score,
      xpEarned: 45,
      completedAt: new Date().toISOString(),
    });
  };

  const segmentExplain: Record<typeof selectedSegment, string> = {
    protocol:
      'Protocol (http:// vs https://): HTTPS encrypts transit traffic, while HTTP is plain text. Remember: scammers can ALSO get HTTPS, so check the root domain next.',
    subdomain:
      'Subdomain (left of root domain): Attackers freely add trusted names like "sbi-kyc" or "paytm" here to fool readers.',
    rootDomain:
      'True Root Domain (immediately left of the TLD and first slash): THIS identifies who actually owns the website.',
    tld:
      'Top-Level Domain (.gov.in, .com, .xyz, .top): Official Indian government sites use .gov.in or .nic.in; phishing kits often use cheap .xyz or .top domains.',
    path:
      'Path & Query String (after the first single slash): Pages and parameters on the server—often stuffed with words like /login or /upi-collect.',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-slate-900/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Hands-On Sandbox · 5 Interactive Cyber Experiments
          </p>
          <h1 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B1020] sm:text-3xl">
            Cyber Lab
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Five safe, hands-on interactive experiments to understand how attacks work and how to block them.
          </p>
        </div>
        <div className="font-mono text-xs tabular-nums text-slate-600">
          Labs Completed: <span className="font-semibold text-blue-700">{completedLabIds.size}</span>{' '}
          / 5
        </div>
      </div>

      <EducationalDemoNotice message="All labs run 100% locally in your browser with fictional examples. No passwords, keys, or personal data are ever stored or sent to any server." />

      {/* Lab Switcher */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {labTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeLab === tab.id;
          const isDone = completedLabIds.has(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveLab(tab.id)}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-xs font-medium transition-colors ${
                isActive
                  ? 'border-[#0B1020] bg-[#0B1020] text-white shadow-xs'
                  : 'border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25 hover:text-[#0B1020]'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Icon
                  className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#71DCFF]' : 'text-slate-400'}`}
                />
                <span className="truncate">{tab.title}</span>
              </span>
              {isDone && (
                <CheckCircle2
                  className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-emerald-400' : 'text-emerald-600'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* LAB A: PASSWORD STRENGTH LAB */}
      {activeLab === 'password-lab' && (
        <SpotlightCard className="space-y-5 p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#0B1020]">
                Password Strength & Entropy Lab
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Test fictional sample passwords locally. Never type your real banking or email password here.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Weak: 123456', value: '123456' },
                { label: 'Predictable: Rohan@1998', value: 'Rohan@1998' },
                { label: 'Strong Passphrase', value: 'Mango-Lantern-River-74!' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setSamplePw(preset.value);
                    setTestedCount((c) => c + 1);
                  }}
                  className="rounded-lg border border-slate-900/10 bg-[#F4F5F7] px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-blue-600/50 hover:text-[#0B1020]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="lab-pw-input" className="block text-xs font-medium text-slate-700">
              Fictional Test Password (never saved or transmitted)
            </label>
            <input
              id="lab-pw-input"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={samplePw}
              onChange={(e) => {
                setSamplePw(e.target.value);
                setTestedCount((c) => c + 1);
              }}
              placeholder="Type a fictional password to inspect..."
              className="mt-2 w-full rounded-xl border border-slate-900/15 bg-[#F4F5F7] px-4 py-3 font-mono text-base text-[#0B1020] focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
              <div className="text-xs text-slate-500">Estimated Entropy</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0B1020]">
                {pwEval.entropyBits} bits
              </div>
              <div className="mt-1 text-xs text-slate-500">Length: {pwEval.length} characters</div>
            </div>
            <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
              <div className="text-xs text-slate-500">Strength Verdict</div>
              <div className="mt-1 text-base font-semibold text-blue-700">{pwEval.verdict}</div>
            </div>
            <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
              <div className="text-xs text-slate-500">Simulated Offline Crack Time</div>
              <div className="mt-1 font-mono text-sm font-semibold text-amber-700">
                {pwEval.crackTime}
              </div>
            </div>
          </div>

          <CyberProgressBar
            label="Overall Password Resistance"
            value={pwEval.strengthPct}
            tone={pwEval.tone}
          />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
              <div className="text-xs font-semibold text-[#0B1020]">Character-Class Audit</div>
              <ul className="space-y-1.5 text-xs">
                {[
                  { label: 'At least 12 characters (16+ ideal)', ok: pwEval.length >= 12 },
                  { label: 'Lowercase letters (a-z)', ok: pwEval.hasLower },
                  { label: 'Uppercase letters (A-Z)', ok: pwEval.hasUpper },
                  { label: 'Numbers (0-9)', ok: pwEval.hasDigit },
                  { label: 'Symbols (!@#$%)', ok: pwEval.hasSymbol },
                ].map((c) => (
                  <li
                    key={c.label}
                    className={`flex items-center gap-2 ${
                      c.ok ? 'font-medium text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{c.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
              <div className="text-xs font-semibold text-[#0B1020]">Detected Weaknesses</div>
              {pwEval.weaknesses.length === 0 ? (
                <p className="text-xs font-medium text-emerald-700">
                  No common pattern weaknesses detected. Pair this style of unique passphrase with 2FA!
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs text-rose-700">
                  {pwEval.weaknesses.map((w) => (
                    <li key={w} className="flex items-start gap-2">
                      <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/10 pt-4">
            <span className="text-xs text-slate-600">
              Try crafting a password with 65+ bits of entropy to maximize your lab score.
            </span>
            <button
              type="button"
              disabled={testedCount < 2 && pwEval.entropyBits < 55}
              onClick={handleLogPasswordLab}
              className="rounded-xl bg-[#0B1020] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-40"
            >
              {completedLabIds.has('password-lab')
                ? 'Update Password Lab Score'
                : 'Complete Password Lab (+35 XP)'}
            </button>
          </div>
        </SpotlightCard>
      )}

      {/* LAB B: PHISHING URL LAB */}
      {activeLab === 'url-lab' && (
        <SpotlightCard className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#0B1020]">
                Phishing URL Anatomy Lab
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Click any color-coded part of the URL to dissect it, then classify all 5 URLs as Legitimate or Phishing.
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-600">
              Evaluated: {Object.keys(urlVerdicts).length} / {URL_SAMPLES.length}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {URL_SAMPLES.map((u, i) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUrlIndex(i)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
                  urlIndex === i
                    ? 'border-[#0B1020] bg-[#0B1020] text-white'
                    : 'border-slate-900/10 bg-[#F4F5F7] text-slate-600 hover:text-[#0B1020]'
                }`}
              >
                URL {i + 1}
                {urlVerdicts[u.id] !== undefined
                  ? urlVerdicts[u.id]
                    ? ' ✓'
                    : ' ✗'
                  : ''}
              </button>
            ))}
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-900/10 bg-[#F4F5F7] p-5">
            <div className="text-xs font-medium text-slate-600">{activeUrl.label}</div>
            <div className="flex flex-wrap items-center gap-1 break-all font-mono text-sm sm:text-base">
              <button
                type="button"
                onClick={() => setSelectedSegment('protocol')}
                className={`rounded-md px-1.5 py-1 transition-colors ${
                  selectedSegment === 'protocol'
                    ? 'bg-amber-200 text-amber-950 ring-1 ring-amber-600'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {activeUrl.protocol}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSegment('subdomain')}
                className={`rounded-md px-1.5 py-1 transition-colors ${
                  selectedSegment === 'subdomain'
                    ? 'bg-rose-200 text-rose-950 ring-1 ring-rose-600'
                    : 'bg-rose-100 text-rose-900'
                }`}
              >
                {activeUrl.subdomain}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSegment('rootDomain')}
                className={`rounded-md px-1.5 py-1 font-bold transition-colors ${
                  selectedSegment === 'rootDomain'
                    ? 'bg-blue-600 text-white ring-1 ring-blue-800'
                    : 'bg-blue-100 text-blue-950'
                }`}
              >
                {activeUrl.rootDomain}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSegment('tld')}
                className={`rounded-md px-1.5 py-1 transition-colors ${
                  selectedSegment === 'tld'
                    ? 'bg-violet-200 text-violet-950 ring-1 ring-violet-600'
                    : 'bg-violet-100 text-violet-900'
                }`}
              >
                {activeUrl.tld}
              </button>
              <button
                type="button"
                onClick={() => setSelectedSegment('path')}
                className={`rounded-md px-1.5 py-1 transition-colors ${
                  selectedSegment === 'path'
                    ? 'bg-slate-800 text-white ring-1 ring-slate-900'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {activeUrl.path}
              </button>
            </div>

            <div className="rounded-xl border border-slate-900/10 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
              {segmentExplain[selectedSegment]}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleUrlGuess(false)}
                className="rounded-xl border border-emerald-600/35 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                Classify: Legitimate URL
              </button>
              <button
                type="button"
                onClick={() => handleUrlGuess(true)}
                className="rounded-xl border border-rose-600/35 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-100"
              >
                Classify: Phishing / Spoofed URL
              </button>
            </div>

            {urlVerdicts[activeUrl.id] !== undefined && (
              <div className="rounded-xl border border-slate-900/10 bg-white p-3.5 text-xs text-slate-700">
                <strong
                  className={urlVerdicts[activeUrl.id] ? 'text-emerald-700' : 'text-rose-600'}
                >
                  {urlVerdicts[activeUrl.id] ? 'Spot on! ' : 'Missed this one. '}
                </strong>
                {activeUrl.explanation}
              </div>
            )}
          </div>
        </SpotlightCard>
      )}

      {/* LAB C: DIGITAL FOOTPRINT LAB */}
      {activeLab === 'footprint-lab' && (
        <SpotlightCard className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#0B1020]">
                Digital Footprint & OSINT Exposure Lab
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Inspect this fictional public profile ("Riya Nair"). Click each public post to see how attackers combine everyday clues.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold tabular-nums text-blue-700">
              Clues Uncovered: {discoveredClues.length} / {FOOTPRINT_CLUES.length}
            </span>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="space-y-2.5">
              {FOOTPRINT_CLUES.map((clue) => {
                const found = discoveredClues.includes(clue.id);
                return (
                  <button
                    key={clue.id}
                    type="button"
                    onClick={() => handleRevealClue(clue.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      found
                        ? 'border-blue-600/40 bg-blue-50'
                        : 'border-slate-900/10 bg-[#F4F5F7] hover:border-slate-900/25 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-blue-700">{clue.platform}</span>
                      <span className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Eye className="h-3.5 w-3.5" />
                        {found ? 'Exposed' : 'Click to Inspect'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-[#0B1020]">{clue.postText}</p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-900/10 bg-[#F4F5F7] p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-[#0B1020]">
                  Simulated Attacker OSINT Dossier
                </h3>
                <span className="text-[11px] font-semibold text-amber-800">Educational View</span>
              </div>

              {discoveredClues.length === 0 ? (
                <p className="text-xs leading-relaxed text-slate-600">
                  Click the public social media items on the left to see how seemingly harmless posts assemble into a targeted impersonation profile.
                </p>
              ) : (
                <div className="space-y-3">
                  {FOOTPRINT_CLUES.filter((c) => discoveredClues.includes(c.id)).map((c) => (
                    <div
                      key={c.id}
                      className="space-y-1 rounded-xl border border-slate-900/10 bg-white p-3.5 text-xs"
                    >
                      <div className="font-semibold text-rose-700">Exposed: {c.exposedData}</div>
                      <p className="text-slate-700">{c.attackerExploit}</p>
                      <p className="font-medium text-emerald-700">Fix: {c.privacyFix}</p>
                    </div>
                  ))}
                </div>
              )}

              {discoveredClues.length === FOOTPRINT_CLUES.length && (
                <div className="rounded-xl border border-emerald-600/30 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
                  Lab Complete (+40 XP)! You uncovered every oversharing risk and privacy defense.
                </div>
              )}
            </div>
          </div>
        </SpotlightCard>
      )}

      {/* LAB D: ENCRYPTION LAB */}
      {activeLab === 'encryption-lab' && (
        <SpotlightCard className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#0B1020]">
                Interactive Encryption & Decryption Lab
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Observe how readable plaintext turns into unreadable ciphertext using a key, and how decryption fails with the wrong key.
              </p>
            </div>
            <div className="flex rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-1 text-xs">
              <button
                type="button"
                onClick={() => setCipherMode('caesar')}
                className={`rounded-lg px-3 py-1 font-medium ${
                  cipherMode === 'caesar' ? 'bg-[#0B1020] text-white' : 'text-slate-600'
                }`}
              >
                Educational Caesar Shift
              </button>
              <button
                type="button"
                onClick={() => setCipherMode('xor')}
                className={`rounded-lg px-3 py-1 font-medium ${
                  cipherMode === 'xor' ? 'bg-[#0B1020] text-white' : 'text-slate-600'
                }`}
              >
                Educational XOR Key
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-amber-500/35 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
            <strong>Toy Cipher vs Real Cryptography:</strong> Caesar and simple XOR ciphers are for visual learning ONLY and can be broken in milliseconds. Real banking websites, HTTPS, and secure messaging use mathematically hardened algorithms like <strong>AES-256-GCM</strong> and <strong>TLS 1.3</strong>.
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <label className="block text-xs font-medium text-slate-700">Plaintext Message</label>
              <textarea
                rows={3}
                value={plainInput}
                onChange={(e) => setPlainInput(e.target.value)}
                className="w-full rounded-xl border border-slate-900/15 bg-[#F4F5F7] p-3 text-sm text-[#0B1020] focus:border-blue-600 focus:bg-white focus:outline-none"
              />

              {cipherMode === 'caesar' ? (
                <div>
                  <div className="flex justify-between text-xs text-slate-700">
                    <span>Shift Key</span>
                    <span className="font-mono font-semibold text-blue-700">
                      +{caesarShift} letters
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={25}
                    value={caesarShift}
                    onChange={(e) => setCaesarShift(Number(e.target.value))}
                    className="mt-1.5 w-full accent-blue-600"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-700">
                    Secret Key Word
                  </label>
                  <input
                    type="text"
                    value={xorKey}
                    onChange={(e) => setXorKey(e.target.value || 'K')}
                    className="mt-1 w-full rounded-xl border border-slate-900/15 bg-[#F4F5F7] px-3 py-2 font-mono text-xs text-[#0B1020] focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Encrypted Ciphertext (in transit)</span>
                </div>
                <p className="mt-2 break-all font-mono text-xs text-[#0B1020]">
                  {cipherText || '—'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
                    <Unlock className="h-3.5 w-3.5" />
                    <span>Decrypted Output</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setWrongKeyTest((w) => !w)}
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      wrongKeyTest
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-white text-slate-700 border border-slate-900/10'
                    }`}
                  >
                    {wrongKeyTest ? 'Using Wrong Key' : 'Simulate Wrong Key'}
                  </button>
                </div>
                <p className="mt-2 break-all font-mono text-xs text-[#0B1020]">
                  {decryptedText || '—'}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
            <div className="text-xs font-semibold text-[#0B1020]">
              Quick Lab Checkpoint: Why must real banking apps use AES-256 / TLS 1.3 instead of a Caesar cipher?
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                'Because Caesar ciphers only work on mobile phones',
                'Because a Caesar cipher only has 25 possible shifts and can be broken instantly, whereas AES-256 has an astronomical keyspace',
              ].map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleCryptoQuiz(idx)}
                  className={`rounded-xl border p-3 text-left text-xs transition-colors ${
                    cryptoQuizChoice === idx
                      ? idx === 1
                        ? 'border-emerald-600 bg-emerald-50 font-medium text-emerald-950'
                        : 'border-rose-600 bg-rose-50 text-rose-950'
                      : 'border-slate-900/10 bg-white text-[#0B1020] hover:border-blue-600/50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {cryptoQuizChoice !== null && (
              <p className="text-xs font-medium text-blue-700">
                {cryptoQuizChoice === 1
                  ? 'Correct! Encryption Lab completed (+40 XP).'
                  : 'Not quite — Caesar shift only has 25 keys, which any computer tries in microseconds. Real apps use AES-256 & TLS 1.3.'}
              </p>
            )}
          </div>
        </SpotlightCard>
      )}

      {/* LAB E: APP PERMISSION CHECKER */}
      {activeLab === 'permission-lab' && (
        <SpotlightCard className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#0B1020]">
                Mobile App Permission Checker Lab
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Audit permissions requested by 2 fictional apps. Mark each permission as Necessary or Excessive / Risky.
              </p>
            </div>
            <div className="flex gap-1.5">
              {FICTIONAL_APPS.map((app, i) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedAppIdx(i)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
                    selectedAppIdx === i
                      ? 'border-[#0B1020] bg-[#0B1020] text-white'
                      : 'border-slate-900/10 bg-[#F4F5F7] text-slate-600'
                  }`}
                >
                  App {i + 1}: {app.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-900/10 bg-[#F4F5F7] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 pb-3">
              <div>
                <h3 className="font-display text-base font-semibold text-[#0B1020]">
                  {currentApp.name}
                </h3>
                <div className="text-xs text-slate-600">
                  Category: {currentApp.category} · Source: {currentApp.source}
                </div>
              </div>
              <span className="font-mono text-xs text-slate-500">
                Audited: {Object.keys(permChoices).length}/{allPermissions.length}
              </span>
            </div>

            <div className="space-y-3">
              {currentApp.permissions.map((perm) => {
                const chosen = permChoices[perm.id];
                const isRight =
                  (perm.necessary && chosen === 'necessary') ||
                  (!perm.necessary && chosen === 'excessive');
                return (
                  <div
                    key={perm.id}
                    className="space-y-2 rounded-xl border border-slate-900/10 bg-white p-3.5"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-sm font-semibold text-[#0B1020]">{perm.name}</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPermChoices((prev) => ({ ...prev, [perm.id]: 'necessary' }))
                          }
                          className={`rounded-lg border px-3 py-1 text-xs font-medium ${
                            chosen === 'necessary'
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                              : 'border-slate-900/15 bg-white text-slate-600 hover:text-[#0B1020]'
                          }`}
                        >
                          Necessary
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPermChoices((prev) => ({ ...prev, [perm.id]: 'excessive' }))
                          }
                          className={`rounded-lg border px-3 py-1 text-xs font-medium ${
                            chosen === 'excessive'
                              ? 'border-rose-600 bg-rose-50 text-rose-900'
                              : 'border-slate-900/15 bg-white text-slate-600 hover:text-[#0B1020]'
                          }`}
                        >
                          Excessive / Risky
                        </button>
                      </div>
                    </div>
                    {permSubmitted && (
                      <p
                        className={`text-xs font-medium ${
                          isRight ? 'text-emerald-700' : 'text-amber-800'
                        }`}
                      >
                        {isRight ? 'Correct — ' : 'Review — '}
                        {perm.reason}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-slate-600">
                Classify permissions across both fictional apps before submitting your audit.
              </span>
              <button
                type="button"
                disabled={Object.keys(permChoices).length < allPermissions.length}
                onClick={handleEvaluatePermissions}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1020] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-40"
              >
                <ShieldCheck className="h-4 w-4 text-[#71DCFF]" />
                Evaluate Permission Audit (+45 XP)
              </button>
            </div>
          </div>
        </SpotlightCard>
      )}
    </div>
  );
};
