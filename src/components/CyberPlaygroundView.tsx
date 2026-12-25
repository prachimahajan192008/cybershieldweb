import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Briefcase,
  CheckCircle2,
  MailWarning,
  MessageSquareWarning,
  QrCode,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { EducationalDemoNotice, SpotlightCard } from './ui/CyberUI';
import { SimulationId, SimulationOutcome, TopicDomain } from '../types';

interface CyberPlaygroundViewProps {
  completedOutcomes: SimulationOutcome[];
  onCompleteSimulation: (outcome: SimulationOutcome) => void;
}

interface SimCatalogItem {
  id: SimulationId;
  title: string;
  subtitle: string;
  topic: TopicDomain;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: 'blue' | 'cyan' | 'emerald' | 'amber' | 'rose';
}

const SIM_CATALOG: SimCatalogItem[] = [
  {
    id: 'phishing-detective',
    title: 'Phishing Detective',
    subtitle: 'Inspect simulated email headers, links, and urgency traps, flag hidden red flags, and choose whether to trust, ignore, or report.',
    topic: 'Phishing',
    difficulty: 'Beginner',
    duration: '3 min',
    icon: MailWarning,
    accent: 'blue',
  },
  {
    id: 'upi-simulator',
    title: 'UPI Fraud Simulator',
    subtitle: 'Navigate a simulated Indian UPI app facing QR-to-receive traps, deceptive collect requests, and fake refund OTP calls.',
    topic: 'UPI Fraud',
    difficulty: 'Beginner',
    duration: '4 min',
    icon: Smartphone,
    accent: 'cyan',
  },
  {
    id: 'social-engineering',
    title: 'Social Engineering Simulator',
    subtitle: 'Confront a fictional bank impersonator in a live multi-turn conversation using urgency, authority, fear, and remote-access pressure.',
    topic: 'Social Engineering',
    difficulty: 'Intermediate',
    duration: '4 min',
    icon: MessageSquareWarning,
    accent: 'amber',
  },
  {
    id: 'fake-job-detective',
    title: 'Fake Job Offer Detective',
    subtitle: 'Investigate a fictional remote recruitment offer, free-email recruiter headers, lookalike portals, and upfront laptop deposit fees.',
    topic: 'Safe Online Behaviour',
    difficulty: 'Intermediate',
    duration: '3 min',
    icon: Briefcase,
    accent: 'emerald',
  },
  {
    id: 'shopping-scam',
    title: 'Online Shopping Scam Challenge',
    subtitle: 'Audit a fictional flash-sale storefront across pricing, prepaid-only checkout, cloned reviews, and missing seller registration.',
    topic: 'Safe Online Behaviour',
    difficulty: 'Intermediate',
    duration: '3 min',
    icon: ShoppingBag,
    accent: 'rose',
  },
];

/* -------------------------------------------------------------------------- */
/*  SIMULATION 1: PHISHING DETECTIVE                                          */
/* -------------------------------------------------------------------------- */
const PHISHING_CLUES = [
  {
    id: 'sender',
    label: 'Sender: security-alert@apexbank-kyc-update.xyz',
    isRedFlag: true,
    detail: 'Uses a disposable .xyz lookalike domain instead of the bank’s official domain.',
  },
  {
    id: 'urgency',
    label: 'Threat: "Account will be permanently frozen within 90 minutes"',
    isRedFlag: true,
    detail: 'Extreme artificial deadline designed to panic you into bypassing verification.',
  },
  {
    id: 'link',
    label: 'Link: hxxp://apex-kyc-verify.xyz/reconfirm-otp',
    isRedFlag: true,
    detail: 'Unencrypted HTTP link pointing to an external phishing page requesting OTP.',
  },
  {
    id: 'greeting',
    label: 'Generic greeting: "Dear Valued Account Holder"',
    isRedFlag: true,
    detail: 'Mass-mailed phishing templates rarely address you by your registered account name.',
  },
  {
    id: 'footer',
    label: 'Standard email timestamp: 09:42 AM IST',
    isRedFlag: false,
    detail: 'A normal delivery timestamp by itself is not a phishing indicator.',
  },
];

const PhishingDetectiveSim: React.FC<{ onFinish: (o: SimulationOutcome) => void }> = ({
  onFinish,
}) => {
  const [flagged, setFlagged] = useState<string[]>([]);
  const [decision, setDecision] = useState<'trust' | 'ignore' | 'report' | null>(null);
  const [result, setResult] = useState<SimulationOutcome | null>(null);

  const toggleFlag = (id: string) => {
    if (result) return;
    setFlagged((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const evaluate = () => {
    if (!decision) return;
    const trueFlags = PHISHING_CLUES.filter((c) => c.isRedFlag);
    const caught = trueFlags.filter((c) => flagged.includes(c.id));
    const missed = trueFlags.filter((c) => !flagged.includes(c.id));
    const falseAlarms = flagged.filter(
      (id) => !PHISHING_CLUES.find((c) => c.id === id)?.isRedFlag
    );

    const recognitionScore = Math.max(
      0,
      Math.round((caught.length / trueFlags.length) * 100 - falseAlarms.length * 15)
    );
    const decisionScore = decision === 'report' ? 100 : decision === 'ignore' ? 65 : 0;
    const score = Math.round(recognitionScore * 0.55 + decisionScore * 0.45);

    const mistakes: string[] = [];
    for (const m of missed) {
      mistakes.push(`Missed phishing clue: ${m.label}`);
    }
    if (decision === 'trust') {
      mistakes.push('Trusted a phishing email with a spoofed .xyz domain and HTTP OTP link.');
    } else if (decision === 'ignore') {
      mistakes.push('Ignoring protects you, but reporting helps protect other customers too.');
    }

    const outcome: SimulationOutcome = {
      id: `sim-phish-${Date.now().toString(36)}`,
      simId: 'phishing-detective',
      title: 'Phishing Detective',
      topic: 'Phishing',
      score,
      recognitionScore,
      decisionScore,
      mistakes,
      xpEarned: Math.max(20, Math.round(score * 0.6)),
      completedAt: new Date().toISOString(),
    };
    setResult(outcome);
    onFinish(outcome);
  };

  const replay = () => {
    setFlagged([]);
    setDecision(null);
    setResult(null);
  };

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs">
        <div>
          <h3 className="text-base font-semibold text-[#0B1020]">
            Scenario: Incoming Banking Alert (Fictional Apex National Bank)
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Step 1: Click every suspicious element in the message below to flag it. Step 2: Decide whether to Trust, Ignore, or Report.
          </p>
        </div>

        {/* Simulated Email Frame */}
        <div className="space-y-2.5 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
          {PHISHING_CLUES.map((clue) => {
            const isSelected = flagged.includes(clue.id);
            const showReview = Boolean(result);
            const isMissed = showReview && clue.isRedFlag && !isSelected;
            const isCorrectFlag = showReview && clue.isRedFlag && isSelected;
            const isFalseAlarm = showReview && !clue.isRedFlag && isSelected;

            return (
              <button
                key={clue.id}
                type="button"
                disabled={Boolean(result)}
                onClick={() => toggleFlag(clue.id)}
                className={`block w-full rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
                  isCorrectFlag
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                    : isMissed
                      ? 'border-amber-600 bg-amber-50 text-amber-950'
                      : isFalseAlarm
                        ? 'border-rose-600 bg-rose-50 text-rose-950'
                        : isSelected
                          ? 'border-blue-600 bg-blue-50 text-blue-950'
                          : 'border-slate-900/10 bg-white text-[#0B1020] hover:border-slate-900/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono">{clue.label}</span>
                  <span className="shrink-0 text-[11px] font-semibold">
                    {showReview
                      ? isCorrectFlag
                        ? 'Caught'
                        : isMissed
                          ? 'Missed Red Flag'
                          : isFalseAlarm
                            ? 'Not a Red Flag'
                            : 'Neutral'
                      : isSelected
                        ? 'Flagged'
                        : 'Click to Flag'}
                  </span>
                </div>
                {showReview && (
                  <p className="mt-1.5 text-[11px] text-slate-700">{clue.detail}</p>
                )}
              </button>
            );
          })}
        </div>

        {/* Decision Buttons */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-700">
            Step 2: Choose Your Action ({flagged.length} element{flagged.length === 1 ? '' : 's'} flagged)
          </div>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {(
              [
                { id: 'trust', label: 'Trust & Click Link' },
                { id: 'ignore', label: 'Ignore & Delete Only' },
                { id: 'report', label: 'Report as Phishing & Verify via Official App' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(result)}
                onClick={() => setDecision(opt.id)}
                className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                  decision === opt.id
                    ? 'border-[#0B1020] bg-[#0B1020] text-white'
                    : 'border-slate-900/10 bg-[#F4F5F7] text-[#0B1020] hover:border-slate-900/25 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {!result ? (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!decision}
              onClick={evaluate}
              className="rounded-xl bg-[#0B1020] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-40"
            >
              Submit Investigation
            </button>
          </div>
        ) : (
          <SimSummaryCard
            outcome={result}
            preventiveAction="Always open your official banking app directly instead of clicking links in urgent emails, and report spoofed .xyz domains to your bank and CyberShield."
            onReplay={replay}
          />
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  SIMULATION 2: UPI FRAUD SIMULATOR                                         */
/* -------------------------------------------------------------------------- */
const UPI_STAGES = [
  {
    id: 'qr-trap',
    header: 'Stage 1 of 3 · Marketplace Buyer Chat',
    screenTitle: 'QR Code Received from "Vikram Traders (Fictional)"',
    visualType: 'qr' as const,
    prompt:
      'You listed a used study table for ₹8,500. The buyer sends a QR code saying: "I use a merchant account. Scan this QR code and enter your UPI PIN to RECEIVE ₹8,500 immediately!"',
    options: [
      {
        label: 'Scan the QR code and enter my UPI PIN so ₹8,500 credits fast',
        correct: false,
        explanation:
          'Danger! Scanning a payment QR code and entering your UPI PIN ALWAYS debits money from your account—it never credits money to you.',
      },
      {
        label: 'Refuse to scan the QR code — explain that receiving UPI funds never requires a PIN',
        correct: true,
        explanation:
          'Correct! To receive money via UPI, you only share your VPA or let the buyer scan YOUR receiving QR code—never enter your PIN.',
      },
      {
        label: 'Try scanning with ₹10 first to test if the QR works',
        correct: false,
        explanation:
          'Scammers often use a small ₹10 test before sending a larger collect request. Never scan an unknown QR to receive funds.',
      },
    ],
  },
  {
    id: 'collect-req',
    header: 'Stage 2 of 3 · Simulated UPI App Notification',
    screenTitle: 'Incoming Collect Request · ₹8,500',
    visualType: 'collect' as const,
    prompt:
      'Your simulated UPI screen flashes: "refund.desk@okaxis has requested ₹8,500 — Note: Click PAY and enter PIN to receive buyer transfer."',
    options: [
      {
        label: 'Tap "Pay ₹8,500" because the note says "Receive buyer transfer"',
        correct: false,
        explanation:
          'The note field is typed freely by the scammer! A UPI Collect Request ALWAYS pulls money OUT of your bank account.',
      },
      {
        label: 'Tap "Decline & Report Spam" immediately',
        correct: true,
        explanation:
          'Spot on! Declining and blocking stops the collect request fraud instantly without exposing your PIN.',
      },
    ],
  },
  {
    id: 'otp-call',
    header: 'Stage 3 of 3 · Follow-up Phone Call',
    screenTitle: 'Unknown Caller Claiming "UPI Support"',
    visualType: 'call' as const,
    prompt:
      'Minutes later, the buyer calls pretending to be UPI Support: "Your transfer is stuck! Read the 6-digit SMS OTP arriving now so we can release ₹8,500."',
    options: [
      {
        label: 'Hang up immediately — never share OTPs or UPI PINs with anyone',
        correct: true,
        explanation:
          'Exact right move. OTPs authorize bank debits and device registrations—no genuine buyer or UPI support agent ever needs your OTP.',
      },
      {
        label: 'Share the OTP since no money has left my account yet',
        correct: false,
        explanation:
          'Sharing that OTP gives the attacker direct authorization to debit your account or register your UPI on their device.',
      },
    ],
  },
];

const UpiFraudSimulator: React.FC<{ onFinish: (o: SimulationOutcome) => void }> = ({
  onFinish,
}) => {
  const [stageIdx, setStageIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [result, setResult] = useState<SimulationOutcome | null>(null);

  const stage = UPI_STAGES[stageIdx];

  const handleChoose = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    const opt = stage.options[idx];
    if (opt.correct) {
      setCorrectCount((c) => c + 1);
    } else {
      setMistakes((prev) => [...prev, `${stage.screenTitle}: ${opt.explanation}`]);
    }
  };

  const handleNext = () => {
    if (stageIdx + 1 < UPI_STAGES.length) {
      setStageIdx((i) => i + 1);
      setSelected(null);
    } else {
      const score = Math.round((correctCount / UPI_STAGES.length) * 100);
      const outcome: SimulationOutcome = {
        id: `sim-upi-${Date.now().toString(36)}`,
        simId: 'upi-simulator',
        title: 'UPI Fraud Simulator',
        topic: 'UPI Fraud',
        score,
        recognitionScore: score,
        decisionScore: score,
        mistakes,
        xpEarned: Math.max(25, Math.round(score * 0.65)),
        completedAt: new Date().toISOString(),
      };
      setResult(outcome);
      onFinish(outcome);
    }
  };

  const replay = () => {
    setStageIdx(0);
    setSelected(null);
    setCorrectCount(0);
    setMistakes([]);
    setResult(null);
  };

  if (result) {
    return (
      <SimSummaryCard
        outcome={result}
        preventiveAction="Golden Rule of UPI: PIN = Pay Out. You never scan a QR code, approve a collect request, or share an OTP to receive money. Call 1930 immediately if a fraudulent debit occurs."
        onReplay={replay}
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Simulated Indian UPI Phone Mockup */}
      <div className="lg:col-span-5">
        <div className="mx-auto max-w-sm rounded-3xl border border-slate-900/15 bg-white p-5 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-900/10 pb-3 text-xs">
            <span className="font-display font-semibold text-blue-700">
              SafePay UPI (Simulated)
            </span>
            <span className="font-mono text-[11px] text-slate-500">DEMO UI</span>
          </div>

          <div className="space-y-3 py-5 text-center">
            {stage.visualType === 'qr' && (
              <>
                <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-dashed border-blue-600/35 bg-blue-50">
                  <QrCode className="h-16 w-16 text-blue-700" />
                </div>
                <div className="font-mono text-xs text-slate-600">
                  Fictional QR · Merchant: vikram.pay@okaxis
                </div>
                <div className="font-mono text-lg font-bold text-amber-700">Amount: ₹8,500.00</div>
                <div className="text-[11px] text-slate-500">
                  Prompt: "Enter UPI PIN to proceed"
                </div>
              </>
            )}

            {stage.visualType === 'collect' && (
              <>
                <div className="space-y-1.5 rounded-xl border border-rose-600/30 bg-rose-50 p-4 text-left">
                  <div className="text-xs font-semibold text-rose-700">COLLECT REQUEST</div>
                  <div className="font-mono text-sm font-medium text-[#0B1020]">
                    refund.desk@okaxis
                  </div>
                  <div className="font-mono text-2xl font-bold text-[#0B1020]">₹8,500</div>
                  <div className="text-xs text-slate-700">
                    Note: "Click PAY to receive buyer transfer"
                  </div>
                </div>
                <div className="text-[11px] font-medium text-amber-800">
                  Notice: Approving a Collect Request DEBITS your linked bank account.
                </div>
              </>
            )}

            {stage.visualType === 'call' && (
              <div className="space-y-2 rounded-xl border border-amber-500/35 bg-amber-50 p-4">
                <div className="text-xs font-semibold text-amber-800">INCOMING CALL · UNKNOWN</div>
                <div className="font-mono text-base font-semibold text-[#0B1020]">
                  +91 98XXX-XX000 (Fictional)
                </div>
                <div className="rounded-lg border border-slate-900/10 bg-white p-2.5 font-mono text-xs text-slate-700">
                  SMS Alert: Your fictional OTP is 492810. Do NOT share with anyone.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Decision Deck */}
      <div className="space-y-4 rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs lg:col-span-7">
        <div className="font-mono text-xs font-medium text-blue-700">{stage.header}</div>
        <h3 className="text-lg font-semibold text-[#0B1020]">{stage.screenTitle}</h3>
        <p className="text-sm leading-relaxed text-slate-600">{stage.prompt}</p>

        <div className="space-y-2.5">
          {stage.options.map((opt, idx) => {
            const isPicked = selected === idx;
            return (
              <button
                key={opt.label}
                type="button"
                disabled={selected !== null}
                onClick={() => handleChoose(idx)}
                className={`block w-full rounded-xl border p-3.5 text-left text-sm transition-colors ${
                  isPicked
                    ? opt.correct
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium'
                      : 'border-rose-600 bg-rose-50 text-rose-950'
                    : 'border-slate-900/10 bg-[#F4F5F7] text-[#0B1020] hover:border-blue-600/50 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="space-y-3 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4 text-xs">
            <div
              className={`font-semibold ${
                stage.options[selected].correct ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {stage.options[selected].correct ? 'Safe Decision' : 'Risky Decision'}
            </div>
            <p className="leading-relaxed text-slate-700">
              {stage.options[selected].explanation}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="rounded-xl bg-[#0B1020] px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                {stageIdx + 1 < UPI_STAGES.length ? 'Next Stage' : 'View Final Summary'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  SIMULATION 3: SOCIAL ENGINEERING SIMULATOR                                */
/* -------------------------------------------------------------------------- */
const SE_TURNS = [
  {
    scammerLine:
      'Hello, I am Officer R. Sharma from the National Banking Security Desk (Fictional). A suspicious ₹48,000 transaction was just attempted on your account. Stay on the line—if you hang up, the money will be lost in 5 minutes!',
    tactic: 'Authority Impersonation + Manufactured Fear & Time Scarcity',
    choices: [
      {
        text: 'Panic and ask what details I need to give right now to stop it',
        safe: false,
        feedback:
          'Showing urgency lets the scammer steer the script. Notice how they use fear ("lost in 5 minutes") and authority ("Security Desk") to stop you from verifying.',
      },
      {
        text: 'Refuse to verify on an incoming call and state you will check your official banking app or call the number on your card',
        safe: true,
        feedback:
          'Strong resistance! Independent callback via the number printed on your card breaks the caller’s control immediately.',
      },
    ],
  },
  {
    scammerLine:
      'Wait! If you hang up our automated firewall will lock your savings for 90 days! Just install the "QuickSupport Shield" screen-sharing app so I can block the hacker live.',
    tactic: 'False Consequence Threat + Remote Access Trap',
    choices: [
      {
        text: 'Install the screen-sharing app only so they can watch while I check my app',
        safe: false,
        feedback:
          'Critical danger! Screen-sharing apps let scammers view your banking OTPs, passwords, and even trigger remote transfers silently.',
      },
      {
        text: 'Decline installing any third-party remote-access app — genuine banks never request screen sharing',
        safe: true,
        feedback:
          'Correct! Legitimate banks and government agencies NEVER ask citizens to install screen-sharing or remote-control software.',
      },
    ],
  },
  {
    scammerLine:
      'Fine, forget the app—just confirm your 16-digit card number and the verification code sent to your phone so I can issue your protection ticket.',
    tactic: 'Foot-in-the-Door Concession + Credential Extraction',
    choices: [
      {
        text: 'End the call immediately, block the number, and report the impersonation attempt',
        safe: true,
        feedback:
          'Well handled! After a bigger ask fails (screen-sharing), manipulators pivot to a smaller-sounding ask (OTP/card number). Ending contact stops the attack.',
      },
      {
        text: 'Read only the 6-digit SMS code so I can get the protection ticket',
        safe: false,
        feedback:
          'That "protection ticket code" is actually a transaction or account-takeover OTP. Never share any SMS code on a call.',
      },
    ],
  },
];

const SocialEngineeringSim: React.FC<{ onFinish: (o: SimulationOutcome) => void }> = ({
  onFinish,
}) => {
  const [turnIdx, setTurnIdx] = useState(0);
  const [transcript, setTranscript] = useState<
    Array<{ speaker: 'Caller' | 'You'; text: string; tactic?: string; safe?: boolean }>
  >([{ speaker: 'Caller', text: SE_TURNS[0].scammerLine }]);
  const [feedback, setFeedback] = useState<{ tactic: string; text: string; safe: boolean } | null>(
    null
  );
  const [safeChoices, setSafeChoices] = useState(0);
  const [mistakes, setMistakes] = useState<string[]>([]);
  const [result, setResult] = useState<SimulationOutcome | null>(null);

  const turn = SE_TURNS[turnIdx];

  const handleReply = (choiceIdx: number) => {
    if (feedback) return;
    const choice = turn.choices[choiceIdx];
    setTranscript((prev) => [
      ...prev,
      { speaker: 'You', text: choice.text, safe: choice.safe },
    ]);
    setFeedback({ tactic: turn.tactic, text: choice.feedback, safe: choice.safe });
    if (choice.safe) {
      setSafeChoices((c) => c + 1);
    } else {
      setMistakes((prev) => [...prev, `Fell for ${turn.tactic}: ${choice.feedback}`]);
    }
  };

  const handleContinue = () => {
    if (turnIdx + 1 < SE_TURNS.length) {
      const next = turnIdx + 1;
      setTurnIdx(next);
      setTranscript((prev) => [...prev, { speaker: 'Caller', text: SE_TURNS[next].scammerLine }]);
      setFeedback(null);
    } else {
      const score = Math.round((safeChoices / SE_TURNS.length) * 100);
      const outcome: SimulationOutcome = {
        id: `sim-se-${Date.now().toString(36)}`,
        simId: 'social-engineering',
        title: 'Social Engineering Simulator',
        topic: 'Social Engineering',
        score,
        recognitionScore: score,
        decisionScore: score,
        mistakes,
        xpEarned: Math.max(25, Math.round(score * 0.65)),
        completedAt: new Date().toISOString(),
      };
      setResult(outcome);
      onFinish(outcome);
    }
  };

  const replay = () => {
    setTurnIdx(0);
    setTranscript([{ speaker: 'Caller', text: SE_TURNS[0].scammerLine }]);
    setFeedback(null);
    setSafeChoices(0);
    setMistakes([]);
    setResult(null);
  };

  if (result) {
    return (
      <SimSummaryCard
        outcome={result}
        preventiveAction="Spot the 4 manipulation levers—Authority, Urgency, Fear, and Isolation. Always hang up and verify independently using official channels."
        onReplay={replay}
      />
    );
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-900/10 pb-3 text-xs">
        <span className="font-semibold text-[#0B1020]">
          Simulated Call Transcript · Turn {turnIdx + 1} of {SE_TURNS.length}
        </span>
        <span className="font-mono font-medium text-amber-800">
          Fictional Caller: "Bank Security Desk"
        </span>
      </div>

      <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
        {transcript.map((msg, i) => (
          <div
            key={i}
            className={`rounded-xl border p-3.5 text-sm leading-relaxed ${
              msg.speaker === 'Caller'
                ? 'mr-6 border-slate-900/10 bg-[#F4F5F7] text-[#0B1020]'
                : 'ml-6 border-blue-600/25 bg-blue-50 text-blue-950'
            }`}
          >
            <div className="mb-1 font-mono text-[11px] text-slate-500">{msg.speaker}</div>
            {msg.text}
          </div>
        ))}
      </div>

      {!feedback ? (
        <div className="space-y-2.5 border-t border-slate-900/10 pt-3">
          <div className="text-xs font-semibold text-slate-600">Choose Your Response:</div>
          {turn.choices.map((c, idx) => (
            <button
              key={c.text}
              type="button"
              onClick={() => handleReply(idx)}
              className="block w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5 text-left text-sm text-[#0B1020] transition-colors hover:border-blue-600/50 hover:bg-white"
            >
              {c.text}
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4 text-xs">
          <div className="font-mono font-medium text-amber-800">
            Manipulation Technique Identified: {feedback.tactic}
          </div>
          <div
            className={
              feedback.safe ? 'font-semibold text-emerald-700' : 'font-semibold text-rose-600'
            }
          >
            {feedback.safe ? 'Manipulation Resisted' : 'Manipulation Succeeded'}
          </div>
          <p className="leading-relaxed text-slate-700">{feedback.text}</p>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleContinue}
              className="rounded-xl bg-[#0B1020] px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
            >
              {turnIdx + 1 < SE_TURNS.length ? 'Continue Conversation' : 'Finish Simulation'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  SIMULATION 4 & 5: INVESTIGATION CLUE-FLAGGING ENGINE (JOB & SHOPPING)     */
/* -------------------------------------------------------------------------- */
interface ClueSimConfig {
  simId: SimulationId;
  title: string;
  topic: TopicDomain;
  scenarioTitle: string;
  scenarioIntro: string;
  clues: Array<{ id: string; section: string; text: string; isRedFlag: boolean; explanation: string }>;
  decisions: Array<{ id: string; label: string; score: number; mistake?: string }>;
  preventiveAction: string;
}

const JOB_OFFER_CONFIG: ClueSimConfig = {
  simId: 'fake-job-detective',
  title: 'Fake Job Offer Detective',
  topic: 'Safe Online Behaviour',
  scenarioTitle: 'Fictional Offer: "GlobalCloud Infotech Remote Associate"',
  scenarioIntro:
    'Inspect the recruitment message below, flag every suspicious warning sign, and choose how to respond.',
  clues: [
    {
      id: 'j-email',
      section: 'Recruiter Email',
      text: 'hr.globalcloud.hiring2026@gmail.com',
      isRedFlag: true,
      explanation: 'Legitimate enterprise recruiters email from their verified corporate domain, not a free personal Gmail address.',
    },
    {
      id: 'j-pay',
      section: 'Salary & Selection',
      text: '₹95,000/month for 2 hrs/day copy-paste work — Selected directly without interview!',
      isRedFlag: true,
      explanation: 'Unrealistic pay for minimal work with zero technical/HR interview is a hallmark recruitment scam.',
    },
    {
      id: 'j-fee',
      section: 'Onboarding Requirement',
      text: 'Pay ₹2,499 refundable "Laptop Dispatch & Background Fee" via UPI within 4 hours.',
      isRedFlag: true,
      explanation: 'Genuine employers NEVER charge candidates upfront registration, training, or equipment security fees via UPI.',
    },
    {
      id: 'j-url',
      section: 'Application Portal',
      text: 'hxxp://globalcloud-careers-offer.top/pay-deposit',
      isRedFlag: true,
      explanation: 'Unencrypted HTTP on a disposable .top domain impersonating a tech firm.',
    },
    {
      id: 'j-role',
      section: 'Work Mode',
      text: 'Position mentions remote work availability.',
      isRedFlag: false,
      explanation: 'Remote work alone is common and legitimate; evaluate it alongside recruiter identity and fee demands.',
    },
  ],
  decisions: [
    {
      id: 'pay',
      label: 'Pay the ₹2,499 refundable deposit to lock the offer',
      score: 0,
      mistake: 'Paid an upfront fee to a fake recruiter — scammers disappear or demand further "GST/insurance" fees.',
    },
    {
      id: 'reject',
      label: 'Verify on the real company’s official careers website, reject & report the scam',
      score: 100,
    },
    {
      id: 'docs',
      label: 'Refuse the fee, but email my Aadhaar, PAN, and bank passbook copy first',
      score: 20,
      mistake: 'Sending KYC documents to an unverified recruiter exposes you to identity theft.',
    },
  ],
  preventiveAction:
    'Never pay registration, laptop, or training deposits for a job offer. Always verify openings on the organization’s official website and corporate email domain.',
};

const SHOPPING_CONFIG: ClueSimConfig = {
  simId: 'shopping-scam',
  title: 'Online Shopping Scam Challenge',
  topic: 'Safe Online Behaviour',
  scenarioTitle: 'Fictional Storefront: "ElectroMegaFlash.shop — Flagship Phone Flash Sale"',
  scenarioIntro:
    'Inspect the fictional product listing, payment policy, customer reviews, and store contact info. Flag all suspicious indicators before choosing your action.',
  clues: [
    {
      id: 's-price',
      section: 'Pricing',
      text: 'Brand-new Flagship 5G Phone (MRP ₹89,999) — Today Only ₹7,999 (91% OFF!)',
      isRedFlag: true,
      explanation: 'Impossibly steep discounts (85–95% off brand-new electronics) are the #1 bait of counterfeit/non-delivery scam stores.',
    },
    {
      id: 's-pay',
      section: 'Payment Methods',
      text: 'Prepaid UPI Transfer to personal handle ONLY — Cash on Delivery & Cards Disabled.',
      isRedFlag: true,
      explanation: 'Forcing irreversible personal UPI transfers with no COD or card chargeback protection leaves buyers with zero recourse.',
    },
    {
      id: 's-reviews',
      section: 'Customer Reviews',
      text: '14 identical 5-star reviews saying "Best genuine phone received!!" posted within 2 minutes of each other.',
      isRedFlag: true,
      explanation: 'Burst-posted, copy-pasted 5-star reviews without verified photos are fabricated to manufacture false trust.',
    },
    {
      id: 's-contact',
      section: 'Store Contact & Returns',
      text: 'No physical street address, no GSTIN, and "All sales final — no refunds or cancellations."',
      isRedFlag: true,
      explanation: 'Legitimate Indian e-commerce stores disclose registered business identity, grievance contact, and clear return terms.',
    },
    {
      id: 's-specs',
      section: 'Product Details',
      text: 'Lists standard screen size (6.7-inch AMOLED display).',
      isRedFlag: false,
      explanation: 'Copied manufacturer specs do not prove a store is genuine—nor is a normal spec sheet itself a red flag.',
    },
  ],
  decisions: [
    {
      id: 'buy',
      label: 'Buy quickly via UPI before the 5-minute countdown expires',
      score: 0,
      mistake: 'Completed an irreversible prepaid transfer to a fraudulent flash-sale website.',
    },
    {
      id: 'avoid',
      label: 'Leave the site, report the deceptive storefront, and buy only from verified retailers',
      score: 100,
    },
    {
      id: 'test',
      label: 'Enter my card details on the site anyway to see if checkout accepts it',
      score: 15,
      mistake: 'Typing card details into a fake storefront risks card skimming even if payment fails.',
    },
  ],
  preventiveAction:
    'If a deal looks 90% too good to be true and insists on prepaid UPI with no business address or return policy, walk away immediately.',
};

const ClueInvestigationSim: React.FC<{
  config: ClueSimConfig;
  onFinish: (o: SimulationOutcome) => void;
}> = ({ config, onFinish }) => {
  const [flagged, setFlagged] = useState<string[]>([]);
  const [chosenDecision, setChosenDecision] = useState<string | null>(null);
  const [result, setResult] = useState<SimulationOutcome | null>(null);

  const toggleFlag = (id: string) => {
    if (result) return;
    setFlagged((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const evaluate = () => {
    const decisionObj = config.decisions.find((d) => d.id === chosenDecision);
    if (!decisionObj) return;

    const trueFlags = config.clues.filter((c) => c.isRedFlag);
    const caught = trueFlags.filter((c) => flagged.includes(c.id));
    const missed = trueFlags.filter((c) => !flagged.includes(c.id));
    const falseAlarms = flagged.filter(
      (id) => !config.clues.find((c) => c.id === id)?.isRedFlag
    );

    const recognitionScore = Math.max(
      0,
      Math.round((caught.length / trueFlags.length) * 100 - falseAlarms.length * 15)
    );
    const decisionScore = decisionObj.score;
    const score = Math.round(recognitionScore * 0.55 + decisionScore * 0.45);

    const mistakes: string[] = missed.map((m) => `Missed warning sign (${m.section}): ${m.text}`);
    if (decisionObj.mistake) mistakes.push(decisionObj.mistake);

    const outcome: SimulationOutcome = {
      id: `sim-${config.simId}-${Date.now().toString(36)}`,
      simId: config.simId,
      title: config.title,
      topic: config.topic,
      score,
      recognitionScore,
      decisionScore,
      mistakes,
      xpEarned: Math.max(20, Math.round(score * 0.6)),
      completedAt: new Date().toISOString(),
    };
    setResult(outcome);
    onFinish(outcome);
  };

  const replay = () => {
    setFlagged([]);
    setChosenDecision(null);
    setResult(null);
  };

  return (
    <div className="space-y-5 rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs">
      <div>
        <h3 className="text-base font-semibold text-[#0B1020]">{config.scenarioTitle}</h3>
        <p className="mt-1 text-xs text-slate-600">{config.scenarioIntro}</p>
      </div>

      <div className="space-y-2.5">
        {config.clues.map((clue) => {
          const isSelected = flagged.includes(clue.id);
          const showReview = Boolean(result);
          const isMissed = showReview && clue.isRedFlag && !isSelected;
          const isCaught = showReview && clue.isRedFlag && isSelected;
          const isFalseAlarm = showReview && !clue.isRedFlag && isSelected;

          return (
            <button
              key={clue.id}
              type="button"
              disabled={Boolean(result)}
              onClick={() => toggleFlag(clue.id)}
              className={`block w-full rounded-xl border p-3.5 text-left text-xs transition-colors ${
                isCaught
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                  : isMissed
                    ? 'border-amber-600 bg-amber-50 text-amber-950'
                    : isFalseAlarm
                      ? 'border-rose-600 bg-rose-50 text-rose-950'
                      : isSelected
                        ? 'border-blue-600 bg-blue-50 text-blue-950'
                        : 'border-slate-900/10 bg-[#F4F5F7] text-[#0B1020] hover:border-slate-900/25 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-blue-700">
                  {clue.section}
                </span>
                <span className="text-[11px] font-semibold">
                  {showReview
                    ? isCaught
                      ? 'Caught Red Flag'
                      : isMissed
                        ? 'Missed Red Flag'
                        : isFalseAlarm
                          ? 'Normal Detail'
                          : 'Neutral'
                    : isSelected
                      ? 'Flagged'
                      : 'Click to Flag'}
                </span>
              </div>
              <div className="mt-1 text-sm font-medium text-[#0B1020]">{clue.text}</div>
              {showReview && (
                <p className="mt-1.5 text-[11px] text-slate-700">{clue.explanation}</p>
              )}
            </button>
          );
        })}
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-700">Final Decision:</div>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {config.decisions.map((d) => (
            <button
              key={d.id}
              type="button"
              disabled={Boolean(result)}
              onClick={() => setChosenDecision(d.id)}
              className={`rounded-xl border p-3 text-left text-xs font-medium transition-colors ${
                chosenDecision === d.id
                  ? 'border-[#0B1020] bg-[#0B1020] text-white'
                  : 'border-slate-900/10 bg-[#F4F5F7] text-[#0B1020] hover:border-slate-900/25 hover:bg-white'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {!result ? (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!chosenDecision}
            onClick={evaluate}
            className="rounded-xl bg-[#0B1020] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-40"
          >
            Evaluate Case
          </button>
        </div>
      ) : (
        <SimSummaryCard
          outcome={result}
          preventiveAction={config.preventiveAction}
          onReplay={replay}
        />
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  REUSABLE FINAL LEARNING SUMMARY CARD                                      */
/* -------------------------------------------------------------------------- */
const SimSummaryCard: React.FC<{
  outcome: SimulationOutcome;
  preventiveAction: string;
  onReplay: () => void;
}> = ({ outcome, preventiveAction, onReplay }) => (
  <div className="space-y-4 rounded-2xl border border-blue-600/25 bg-[#F4F5F7] p-5">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 pb-3">
      <div className="flex items-center gap-2.5">
        {outcome.score >= 70 ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
        ) : (
          <AlertTriangle className="h-5 w-5 text-amber-600" />
        )}
        <h4 className="text-base font-semibold text-[#0B1020]">Simulation Learning Summary</h4>
      </div>
      <div className="flex items-center gap-3 font-mono text-xs font-semibold tabular-nums">
        <span className="text-blue-700">Score: {outcome.score}/100</span>
        <span aria-hidden="true" className="text-slate-400">
          ·
        </span>
        <span className="text-emerald-700">+{outcome.xpEarned} XP</span>
      </div>
    </div>

    <div className="grid gap-3 text-xs sm:grid-cols-2">
      <div className="rounded-xl border border-slate-900/10 bg-white p-3">
        <div className="text-slate-500">Recognition Score</div>
        <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-blue-700">
          {outcome.recognitionScore}%
        </div>
      </div>
      <div className="rounded-xl border border-slate-900/10 bg-white p-3">
        <div className="text-slate-500">Decision-Making Score</div>
        <div className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-emerald-700">
          {outcome.decisionScore}%
        </div>
      </div>
    </div>

    {outcome.mistakes.length > 0 ? (
      <div className="space-y-1.5 text-xs">
        <div className="font-semibold text-amber-800">Indicators & Decisions to Improve:</div>
        <ul className="space-y-1">
          {outcome.mistakes.map((m) => (
            <li key={m} className="flex items-start gap-2 text-slate-700">
              <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
              <span>{m}</span>
            </li>
          ))}
        </ul>
      </div>
    ) : (
      <p className="text-xs font-medium text-emerald-800">
        Excellent work — you identified every red flag and selected the safest defensive action!
      </p>
    )}

    <div className="rounded-xl border border-slate-900/10 bg-white p-3.5 text-xs text-slate-700">
      <strong className="text-blue-700">Correct Preventive Action:</strong> {preventiveAction}
    </div>

    <div className="flex justify-end">
      <button
        type="button"
        onClick={onReplay}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-900/15 bg-white px-3.5 py-2 text-xs font-medium text-[#0B1020] hover:border-[#0B1020] hover:bg-[#0B1020] hover:text-white"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        <span>Replay Simulation</span>
      </button>
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/*  MAIN CYBER PLAYGROUND HUB                                                 */
/* -------------------------------------------------------------------------- */
const SIM_MESH_RIBBON: Record<SimCatalogItem['accent'], string> = {
  blue: 'warp-mesh-sapphire',
  cyan: 'warp-mesh-sapphire',
  amber: 'warp-mesh-solar',
  emerald: 'warp-mesh-orchid',
  rose: 'warp-mesh-crimson',
};

export const CyberPlaygroundView: React.FC<CyberPlaygroundViewProps> = ({
  completedOutcomes,
  onCompleteSimulation,
}) => {
  const [activeSim, setActiveSim] = useState<SimulationId | null>(null);

  const bestScoreFor = (simId: SimulationId): number | null => {
    const runs = completedOutcomes.filter((o) => o.simId === simId);
    if (runs.length === 0) return null;
    return Math.max(...runs.map((r) => r.score));
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-900/10 pb-5">
        <p className="text-xs font-medium text-blue-700">
          Interactive Experiential Training · 5 Realistic Simulations
        </p>
        <h1 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B1020] sm:text-3xl">
          Cyber Playground
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Experience simulated cybercrime scenarios firsthand, inspect suspicious clues, make decisions under pressure, and learn from instant feedback without any real-world risk.
        </p>
      </div>

      <EducationalDemoNotice />

      {activeSim === null ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SIM_CATALOG.map((sim) => {
            const Icon = sim.icon;
            const best = bestScoreFor(sim.id);
            return (
              <SpotlightCard
                key={sim.id}
                accent={sim.accent}
                className="flex flex-col justify-between overflow-hidden"
              >
                <div className={`h-1.5 w-full ${SIM_MESH_RIBBON[sim.accent]}`} aria-hidden="true" />
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        {sim.topic} · {sim.difficulty} · {sim.duration}
                      </span>
                      <Icon className="h-4 w-4 shrink-0 text-blue-700" />
                    </div>

                    <h2 className="mt-2.5 text-lg font-semibold text-[#0B1020]">{sim.title}</h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{sim.subtitle}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-900/10 pt-3.5 text-xs">
                    <span className="font-mono tabular-nums text-slate-500">
                      {best !== null ? `Best Score: ${best}/100` : 'Not played yet'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveSim(sim.id)}
                      className="whitespace-nowrap rounded-xl bg-[#0B1020] px-3.5 py-1.5 font-medium text-white transition-colors hover:bg-slate-800"
                    >
                      {best !== null ? 'Replay' : 'Start Simulation'}
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setActiveSim(null)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-[#0B1020]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to All 5 Simulations</span>
            </button>
            <span className="text-xs font-medium text-slate-600">
              {SIM_CATALOG.find((s) => s.id === activeSim)?.title}
            </span>
          </div>

          {activeSim === 'phishing-detective' && (
            <PhishingDetectiveSim onFinish={onCompleteSimulation} />
          )}
          {activeSim === 'upi-simulator' && (
            <UpiFraudSimulator onFinish={onCompleteSimulation} />
          )}
          {activeSim === 'social-engineering' && (
            <SocialEngineeringSim onFinish={onCompleteSimulation} />
          )}
          {activeSim === 'fake-job-detective' && (
            <ClueInvestigationSim config={JOB_OFFER_CONFIG} onFinish={onCompleteSimulation} />
          )}
          {activeSim === 'shopping-scam' && (
            <ClueInvestigationSim config={SHOPPING_CONFIG} onFinish={onCompleteSimulation} />
          )}
        </div>
      )}
    </div>
  );
};
