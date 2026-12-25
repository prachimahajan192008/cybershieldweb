import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  FileSearch,
  KeyRound,
  Lightbulb,
  Lock,
  MessageSquare,
  PhoneIncoming,
  RotateCcw,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { CyberProgressBar, EducationalDemoNotice } from './ui/CyberUI';
import { EscapeRoomRecord } from '../types';

interface CyberEscapeRoomViewProps {
  records: EscapeRoomRecord[];
  onCompleteMission: (record: EscapeRoomRecord) => void;
}

type EvidenceTab = 'call' | 'chat' | 'sms';

interface EscapeStage {
  stageNumber: number;
  levelLabel: string;
  title: string;
  directive: string;
  recommendedEvidence: EvidenceTab;
  hint: string;
  options: Array<{
    id: string;
    text: string;
    isCorrect: boolean;
    clueOutcome: string;
  }>;
  unlockedFinding: string;
}

const MISSION_STAGES: EscapeStage[] = [
  {
    stageNumber: 1,
    levelLabel: 'Level 1 · Initial Breach',
    title: 'Locate the Attacker’s Entry Vector',
    directive:
      'Examine the Call Transcript and WhatsApp Chat in the Evidence Locker. How did the attacker watch Aarav’s phone screen in real time?',
    recommendedEvidence: 'chat',
    hint: 'Check the 14:04 WhatsApp message where the fictional caller sent a 9-digit pairing code.',
    options: [
      {
        id: 'wifi',
        text: 'They hacked his home Wi-Fi router from a public coffee shop',
        isCorrect: false,
        clueOutcome: 'Re-check the WhatsApp chat — Aarav was tricked into installing a specific app.',
      },
      {
        id: 'remote-app',
        text: 'They tricked Aarav into installing "AnyView Remote Support" and sharing its 9-digit screen-access code',
        isCorrect: true,
        clueOutcome:
          'Clue Confirmed! Installing AnyView Remote Support and sharing the 9-digit pairing code gave the scammer live screen visibility.',
      },
      {
        id: 'sim-card',
        text: 'They physically stole Aarav’s SIM card from his wallet',
        isCorrect: false,
        clueOutcome: 'The evidence shows Aarav still had his phone and received live SMS alerts at 14:08.',
      },
    ],
    unlockedFinding:
      'Entry Vector: Screen-sharing app ("AnyView Remote Support") paired via 9-digit code at 14:05.',
  },
  {
    stageNumber: 2,
    levelLabel: 'Level 2 · Psychological Tactic',
    title: 'Identify the Social Engineering Technique',
    directive:
      'Inspect the Call Transcript at 14:01. Which psychological manipulation pattern stopped Aarav from hanging up and verifying independently?',
    recommendedEvidence: 'call',
    hint: 'Notice the caller’s fake job title and the 10-minute account-freeze threat.',
    options: [
      {
        id: 'authority-fear',
        text: 'Authority Impersonation + Artificial Urgency & Fear ("Fraud Prevention Officer" + "account freezes in 10 minutes")',
        isCorrect: true,
        clueOutcome:
          'Clue Confirmed! Combining official-sounding authority with a panicked countdown overrides critical thinking.',
      },
      {
        id: 'reward-lure',
        text: 'Lottery / Cashback Prize Greed',
        isCorrect: false,
        clueOutcome: 'No prize or cashback was offered in the call transcript — look closely at the threat used.',
      },
      {
        id: 'sql-injection',
        text: 'Automated SQL Injection on the bank’s web server',
        isCorrect: false,
        clueOutcome: 'This breach exploited human trust over a voice call, not a server code vulnerability.',
      },
    ],
    unlockedFinding:
      'Manipulation Tactic: Authority Impersonation ("Horizon Bank Fraud Officer") combined with 10-minute Freeze Fear.',
  },
  {
    stageNumber: 3,
    levelLabel: 'Level 3 · Forensic Timeline',
    title: 'Pinpoint What Was Compromised',
    directive:
      'Cross-reference the SMS Inbox at 14:08 and 14:11. What exact secret was exposed over screen sharing that caused BOTH the ₹25,000 debit AND account lockout?',
    recommendedEvidence: 'sms',
    hint: 'Look at the two SMS messages arriving at 14:08 and 14:10 while screen sharing was active.',
    options: [
      {
        id: 'public-ifsc',
        text: 'Only Aarav’s bank branch IFSC code',
        isCorrect: false,
        clueOutcome: 'An IFSC code is public and cannot authorize a ₹25,000 debit or reset account access.',
      },
      {
        id: 'otp-device',
        text: 'Device Re-Registration OTP (14:08) and Transaction Authorization OTP (14:10) viewed live through the screen-sharing app',
        isCorrect: true,
        clueOutcome:
          'Clue Confirmed! Even without Aarav reading the OTP aloud, the remote screen app exposed both OTP banners—allowing password reset and the ₹25,000 transfer.',
      },
      {
        id: 'email-sig',
        text: 'His LinkedIn profile URL',
        isCorrect: false,
        clueOutcome: 'A LinkedIn URL cannot authorize mobile banking transfers or lock out credentials.',
      },
    ],
    unlockedFinding:
      'Compromised Credentials: Banking Device-Registration OTP (14:08) & IMPS Transfer OTP (14:10) captured via screen sharing.',
  },
  {
    stageNumber: 4,
    levelLabel: 'Level 4 · Containment & Recovery',
    title: 'Select the Golden-Hour Emergency Action Plan',
    directive:
      'It is now 14:16 — five minutes after the ₹25,000 debit. Choose the immediate response sequence to stop further theft and maximize lien/recovery chances.',
    recommendedEvidence: 'sms',
    hint: 'First cut the attacker’s remote access, then trigger the Golden Hour financial freeze via 1930 and the official bank helpline.',
    options: [
      {
        id: 'call-back-scammer',
        text: 'Call the same +91 98XXX-XX301 number back and ask them to refund the ₹25,000',
        isCorrect: false,
        clueOutcome: 'Never re-engage the scammer — they will attempt a second "refund fee" scam.',
      },
      {
        id: 'golden-hour',
        text: 'Disconnect internet & uninstall AnyView Remote Support, immediately call 1930 (and file on cybercrime.gov.in) with UTR #IMPS8849201, freeze account via official bank number, and preserve all screenshots',
        isCorrect: true,
        clueOutcome:
          'Case Solved! Severing remote access stops ongoing drain while calling 1930 in the Golden Hour enables lien placement on the destination account.',
      },
      {
        id: 'factory-reset-wait',
        text: 'Delete all SMS and WhatsApp logs immediately and visit the bank next week',
        isCorrect: false,
        clueOutcome: 'Deleting evidence hurts the police investigation, and waiting a week misses the Golden Hour window.',
      },
    ],
    unlockedFinding:
      'Containment Protocol: Sever remote app + Call 1930 / cybercrime.gov.in with UTR #IMPS8849201 + Official Bank Freeze + Preserve Evidence.',
  },
];

const TOTAL_MISSION_SECONDS = 360; // 6 minutes

export const CyberEscapeRoomView: React.FC<CyberEscapeRoomViewProps> = ({
  records,
  onCompleteMission,
}) => {
  const [started, setStarted] = useState(false);
  const [stageIdx, setStageIdx] = useState(0);
  const [evidenceTab, setEvidenceTab] = useState<EvidenceTab>('call');
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_MISSION_SECONDS);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [stageFeedback, setStageFeedback] = useState<{ correct: boolean; message: string } | null>(
    null
  );
  const [unlockedFindings, setUnlockedFindings] = useState<string[]>([]);
  const [completedRecord, setCompletedRecord] = useState<EscapeRoomRecord | null>(null);

  useEffect(() => {
    if (!started || completedRecord) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [started, completedRecord]);

  const currentStage = MISSION_STAGES[stageIdx];

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStart = () => {
    setStarted(true);
    setStageIdx(0);
    setEvidenceTab('call');
    setSecondsLeft(TOTAL_MISSION_SECONDS);
    setHintsUsed(0);
    setShowHint(false);
    setWrongAttempts(0);
    setStageFeedback(null);
    setUnlockedFindings([]);
    setCompletedRecord(null);
  };

  const handleRevealHint = () => {
    if (!showHint) {
      setShowHint(true);
      setHintsUsed((h) => h + 1);
    }
  };

  const handleSelectOption = (optionId: string) => {
    if (stageFeedback?.correct) return;
    const opt = currentStage.options.find((o) => o.id === optionId);
    if (!opt) return;

    if (opt.isCorrect) {
      setStageFeedback({ correct: true, message: opt.clueOutcome });
      setUnlockedFindings((prev) => [...prev, currentStage.unlockedFinding]);
    } else {
      setWrongAttempts((w) => w + 1);
      setStageFeedback({ correct: false, message: opt.clueOutcome });
    }
  };

  const handleAdvanceStage = () => {
    if (stageIdx + 1 < MISSION_STAGES.length) {
      const next = stageIdx + 1;
      setStageIdx(next);
      setEvidenceTab(MISSION_STAGES[next].recommendedEvidence);
      setShowHint(false);
      setStageFeedback(null);
    } else {
      const rawScore = Math.max(
        40,
        100 - wrongAttempts * 10 - hintsUsed * 5 + (secondsLeft > 120 ? 5 : 0)
      );
      const finalScore = Math.min(100, rawScore);
      const xpEarned = Math.round(finalScore * 0.9);
      const record: EscapeRoomRecord = {
        missionId: 'missing-25000',
        missionTitle: 'The Missing ₹25,000',
        completedStages: MISSION_STAGES.length,
        totalStages: MISSION_STAGES.length,
        score: finalScore,
        timeRemainingSec: secondsLeft,
        hintsUsed,
        xpEarned,
        completedAt: new Date().toISOString(),
      };
      setCompletedRecord(record);
      onCompleteMission(record);
    }
  };

  const bestRecord =
    records.length > 0
      ? records.reduce((best, cur) => (cur.score > best.score ? cur : best), records[0])
      : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-900/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Multi-Stage Detective Investigation · 4 Timed Levels
          </p>
          <h1 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B1020] sm:text-3xl">
            Cyber Escape Room — "The Missing ₹25,000"
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            Investigate a realistic fictional account-takeover case. Inspect call transcripts, WhatsApp chats, and bank SMS logs to unlock each stage before the timer expires.
          </p>
        </div>

        {started && !completedRecord && (
          <div className="flex shrink-0 items-center gap-4 rounded-xl border border-slate-900/10 bg-white px-4 py-2.5 font-mono text-xs shadow-xs">
            <div className="flex items-center gap-1.5 text-amber-700">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-semibold tabular-nums">
                {formatTimer(secondsLeft)}
              </span>
            </div>
            <span aria-hidden="true" className="text-slate-300">
              |
            </span>
            <span className="tabular-nums text-slate-700">
              Stage {stageIdx + 1}/{MISSION_STAGES.length}
            </span>
          </div>
        )}
      </div>

      <EducationalDemoNotice message="Fictional Detective Mission: All names (Aarav Mehta, Horizon Bank), phone numbers, UPI IDs, and UTR numbers are 100% fictional for safe interactive training." />

      {/* INTRO BRIEFING */}
      {!started && (
        <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xs">
          <div className="warp-mesh-crimson h-1.5 w-full" aria-hidden="true" />
          <div className="p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
              <div className="space-y-4 lg:col-span-8">
                <div className="font-mono text-xs font-medium text-blue-700">
                  CASE FILE #CS-ESC-01 · 4 STAGES · 06:00 TIMER
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#0B1020]">
                  Mission Briefing: The Missing ₹25,000
                </h2>
                <p className="text-sm leading-relaxed text-slate-700">
                  At 14:01, fictional college student <strong>Aarav Mehta</strong> answered a panicked call from someone claiming to be from Horizon Bank’s Fraud Prevention Desk. Eleven minutes later, ₹25,000 vanished from his savings account and his mobile banking password was changed.
                </p>
                <p className="text-sm leading-relaxed text-slate-600">
                  Your job as lead investigator: inspect his fictional Call Log, WhatsApp Chat, and SMS Alerts to reconstruct the attack chain, unlock all 4 forensic stages, and compile the Final Investigation Report.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleStart}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B1020] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
                  >
                    <FileSearch className="h-4 w-4 text-[#71DCFF]" />
                    <span>Start Investigation</span>
                  </button>
                  {bestRecord && (
                    <span className="font-mono text-xs font-semibold tabular-nums text-emerald-700">
                      Best Run: {bestRecord.score}/100 · {formatTimer(bestRecord.timeRemainingSec)}{' '}
                      left
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-5 text-xs lg:col-span-4">
                <div className="font-semibold text-[#0B1020]">Mission Stages</div>
                {MISSION_STAGES.map((st) => (
                  <div key={st.stageNumber} className="flex items-center gap-2.5 text-slate-700">
                    <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      Stage {st.stageNumber}: {st.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVE ESCAPE ROOM GAMEPLAY */}
      {started && !completedRecord && (
        <div className="space-y-5">
          <CyberProgressBar
            value={(stageIdx / MISSION_STAGES.length) * 100}
            label={`Investigation Progress · ${currentStage.levelLabel}`}
            valueLabel={`${unlockedFindings.length} of ${MISSION_STAGES.length} Clues Unlocked`}
            tone="cyan"
          />

          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            {/* LEFT: EVIDENCE LOCKER */}
            <section className="space-y-4 rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs lg:col-span-5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#0B1020]">Digital Evidence Locker</h2>
                <span className="font-mono text-[11px] text-slate-500">Inspect to find clues</span>
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-1">
                {(
                  [
                    { id: 'call', label: 'Call Log', icon: PhoneIncoming },
                    { id: 'chat', label: 'WhatsApp', icon: MessageSquare },
                    { id: 'sms', label: 'SMS Alerts', icon: Smartphone },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setEvidenceTab(tab.id)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors ${
                        evidenceTab === tab.id
                          ? 'bg-[#0B1020] text-white'
                          : 'text-slate-600 hover:text-[#0B1020]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Evidence Content */}
              <div className="space-y-3 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4 text-xs leading-relaxed">
                {evidenceTab === 'call' && (
                  <>
                    <div className="font-mono text-[11px] font-semibold text-amber-800">
                      14:01 IST · Incoming Call from +91 98XXX-XX301 (Fictional)
                    </div>
                    <p className="text-[#0B1020]">
                      <strong>Caller:</strong> "Mr. Aarav, I am Officer Verma from Horizon Bank Fraud Prevention Desk. An unauthorized ₹48,000 transaction is pending right now!"
                    </p>
                    <p className="text-slate-700">
                      <strong>Caller:</strong> "If you hang up or delay, your savings account will be permanently frozen within 10 minutes. Stay on this call and follow my instructions immediately."
                    </p>
                    <p className="text-slate-600">
                      <strong>Aarav:</strong> "Okay, please stop it! What should I do?"
                    </p>
                  </>
                )}

                {evidenceTab === 'chat' && (
                  <>
                    <div className="font-mono text-[11px] font-semibold text-blue-700">
                      14:04 IST · WhatsApp ("Horizon Support Desk" — Unverified Mobile)
                    </div>
                    <div className="space-y-2">
                      <div className="rounded-lg border border-slate-900/10 bg-white p-2.5 text-[#0B1020]">
                        <strong>Support Desk (14:04):</strong> Download "AnyView Remote Support" from the Play Store so our security server can cancel the pending debit.
                      </div>
                      <div className="rounded-lg border border-blue-600/25 bg-blue-50 p-2.5 text-blue-950">
                        <strong>Aarav (14:05):</strong> Installed. The 9-digit screen-access code on my phone is 742-991-308.
                      </div>
                      <div className="rounded-lg border border-slate-900/10 bg-white p-2.5 text-[#0B1020]">
                        <strong>Support Desk (14:06):</strong> Connected! Now keep your SMS app open for 2 minutes while we run verification. Do not touch the screen.
                      </div>
                    </div>
                  </>
                )}

                {evidenceTab === 'sms' && (
                  <>
                    <div className="font-mono text-[11px] font-semibold text-rose-700">
                      SMS Inbox · 14:08 – 14:12 IST (Recorded while screen-sharing active)
                    </div>
                    <div className="space-y-2 font-mono text-[11px]">
                      <div className="rounded-lg border border-slate-900/10 bg-white p-2.5 text-[#0B1020]">
                        <span className="font-semibold text-amber-700">[14:08]</span> HorizonBank: OTP 618402 for NEW DEVICE REGISTRATION. Never share this OTP.
                      </div>
                      <div className="rounded-lg border border-slate-900/10 bg-white p-2.5 text-[#0B1020]">
                        <span className="font-semibold text-amber-700">[14:10]</span> HorizonBank: OTP 904771 to authorize IMPS transfer of Rs. 25,000.
                      </div>
                      <div className="rounded-lg border border-rose-600/25 bg-rose-50 p-2.5 text-rose-950">
                        <span className="font-semibold text-rose-700">[14:11]</span> HorizonBank Alert: Rs. 25,000 debited via IMPS (UTR #IMPS8849201) to beneficiary quick.settle@okaxis.
                      </div>
                      <div className="rounded-lg border border-slate-900/10 bg-white p-2.5 text-slate-600">
                        <span className="text-slate-500">[14:12]</span> HorizonBank: Mobile banking login password was changed from a new device.
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Unlocked Clues Board */}
              {unlockedFindings.length > 0 && (
                <div className="space-y-2 border-t border-slate-900/10 pt-3">
                  <div className="text-xs font-semibold text-emerald-700">
                    Verified Case Findings ({unlockedFindings.length})
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {unlockedFindings.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            {/* RIGHT: ACTIVE STAGE CHALLENGE */}
            <section className="space-y-5 rounded-2xl border border-slate-900/10 bg-white p-6 shadow-xs lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-xs font-medium text-blue-700">
                  <KeyRound className="h-4 w-4" />
                  <span>
                    Stage {currentStage.stageNumber} of {MISSION_STAGES.length} ·{' '}
                    {currentStage.levelLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleRevealHint}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
                >
                  <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                  <span>{showHint ? 'Hint Revealed' : 'Use Hint (-5 pts)'}</span>
                </button>
              </div>

              <div>
                <h2 className="font-display text-xl font-semibold text-[#0B1020]">
                  {currentStage.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {currentStage.directive}
                </p>
              </div>

              {showHint && (
                <div className="rounded-xl border border-amber-500/35 bg-amber-50 p-3.5 text-xs text-amber-950">
                  <strong>Investigator Hint:</strong> {currentStage.hint}
                </div>
              )}

              <div className="space-y-2.5">
                {currentStage.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={Boolean(stageFeedback?.correct)}
                    onClick={() => handleSelectOption(opt.id)}
                    className="block w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4 text-left text-sm leading-relaxed text-[#0B1020] transition-colors hover:border-blue-600/50 hover:bg-white disabled:opacity-75"
                  >
                    {opt.text}
                  </button>
                ))}
              </div>

              {stageFeedback && (
                <div
                  className={`space-y-3 rounded-xl border p-4 text-xs leading-relaxed ${
                    stageFeedback.correct
                      ? 'border-emerald-600/30 bg-emerald-50 text-emerald-950'
                      : 'border-rose-600/30 bg-rose-50 text-rose-950'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {stageFeedback.correct ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <ShieldAlert className="h-4 w-4 text-rose-600" />
                    )}
                    <span>
                      {stageFeedback.correct
                        ? 'Clue Verified — Next Stage Unlocked'
                        : 'Evidence Mismatch — Try Another Deduction'}
                    </span>
                  </div>
                  <p>{stageFeedback.message}</p>
                  {stageFeedback.correct && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleAdvanceStage}
                        className="rounded-xl bg-[#0B1020] px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
                      >
                        {stageIdx + 1 < MISSION_STAGES.length
                          ? `Unlock Stage ${stageIdx + 2}`
                          : 'Generate Final Investigation Report'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* FINAL INVESTIGATION REPORT */}
      {completedRecord && (
        <section className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xs">
          <div className="warp-mesh-sapphire h-1.5 w-full" aria-hidden="true" />
          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-900/10 pb-5">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs font-semibold text-emerald-700">
                  <Award className="h-4 w-4" />
                  <span>ACHIEVEMENT UNLOCKED: CASE CLOSED — THE MISSING ₹25,000</span>
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#0B1020]">
                  Final Forensic Investigation Report
                </h2>
              </div>
              <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
                <div className="text-right">
                  <div className="text-slate-500">Investigation Score</div>
                  <div className="text-xl font-bold text-emerald-700">
                    {completedRecord.score}/100
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-slate-500">XP Reward</div>
                  <div className="text-xl font-bold text-blue-700">
                    +{completedRecord.xpEarned} XP
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 text-xs sm:grid-cols-3">
              <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
                <div className="text-slate-500">Time Remaining</div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#0B1020]">
                  {formatTimer(completedRecord.timeRemainingSec)}
                </div>
              </div>
              <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
                <div className="text-slate-500">Stages Cleared</div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-700">
                  {completedRecord.completedStages} / {completedRecord.totalStages}
                </div>
              </div>
              <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
                <div className="text-slate-500">Hints Used</div>
                <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-amber-700">
                  {completedRecord.hintsUsed}
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-[#0B1020]">Reconstructed Attack Chain</h3>
              <div className="divide-y divide-slate-900/10 rounded-xl border border-slate-900/10 bg-[#F4F5F7]">
                {unlockedFindings.map((finding, idx) => (
                  <div
                    key={finding}
                    className="flex items-start gap-3 px-4 py-3 text-xs text-slate-800"
                  >
                    <span className="font-mono font-semibold text-blue-700">0{idx + 1}.</span>
                    <span>{finding}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleStart}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-900/15 bg-white px-4 py-2 text-xs font-medium text-[#0B1020] hover:border-[#0B1020] hover:bg-[#0B1020] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay Mission</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
