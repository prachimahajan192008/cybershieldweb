import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { INITIAL_ASSESSMENT_QUESTIONS } from '../data/arenaData';
import {
  ActiveTab,
  AiCoachResponse,
  GamifiedProgress,
  InitialAssessmentResult,
} from '../types';
import { ComputedCyberProfile } from '../utils/profileMetrics';
import { CyberProgressBar, SpotlightCard } from './ui/CyberUI';

interface CyberProfileCoachViewProps {
  progress: GamifiedProgress;
  profile: ComputedCyberProfile;
  onCompleteAssessment: (result: InitialAssessmentResult) => void;
  onNavigate: (tab: ActiveTab) => void;
  onResetProgress: () => void;
}

export const CyberProfileCoachView: React.FC<CyberProfileCoachViewProps> = ({
  progress,
  profile,
  onCompleteAssessment,
  onNavigate,
  onResetProgress,
}) => {
  const [takingAssessment, setTakingAssessment] = useState(!progress.initialAssessment);
  const [assessIdx, setAssessIdx] = useState(0);
  const [assessAnswers, setAssessAnswers] = useState<
    Array<{
      questionId: string;
      topic: InitialAssessmentResult['answers'][number]['topic'];
      dimension: InitialAssessmentResult['answers'][number]['dimension'];
      isCorrect: boolean;
    }>
  >([]);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);

  // AI Personal Cybersecurity Coach state
  const [coachQuestion, setCoachQuestion] = useState('');
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachResponse, setCoachResponse] = useState<AiCoachResponse | null>(null);

  const currentAssessQ = INITIAL_ASSESSMENT_QUESTIONS[assessIdx];

  const handleStartAssessment = () => {
    setTakingAssessment(true);
    setAssessIdx(0);
    setAssessAnswers([]);
    setSelectedChoice(null);
  };

  const handleSelectAssessChoice = (idx: number) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(idx);
  };

  const handleNextAssess = () => {
    if (selectedChoice === null) return;
    const isCorrect = selectedChoice === currentAssessQ.correctIndex;
    const nextAnswers = [
      ...assessAnswers,
      {
        questionId: currentAssessQ.id,
        topic: currentAssessQ.topic,
        dimension: currentAssessQ.dimension,
        isCorrect,
      },
    ];

    if (assessIdx + 1 < INITIAL_ASSESSMENT_QUESTIONS.length) {
      setAssessAnswers(nextAnswers);
      setAssessIdx((i) => i + 1);
      setSelectedChoice(null);
    } else {
      const correctCount = nextAnswers.filter((a) => a.isCorrect).length;
      const overallScore = Math.round(
        (correctCount / INITIAL_ASSESSMENT_QUESTIONS.length) * 100
      );
      onCompleteAssessment({
        completedAt: new Date().toISOString(),
        answers: nextAnswers,
        overallScore,
      });
      setTakingAssessment(false);
      setSelectedChoice(null);
    }
  };

  const handleAskCoach = async () => {
    setCoachLoading(true);
    setCoachError(null);
    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          xp: profile.xp,
          level: profile.level,
          completedChallengesCount: profile.completedChallengesCount,
          dimensions: profile.dimensions,
          topicPerformance: profile.topicPerformance,
          repeatedMistakes: profile.repeatedMistakes,
          userQuestion: coachQuestion.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCoachError(
          data.error || 'Could not reach the AI Personal Cybersecurity Coach.'
        );
      } else {
        setCoachResponse(data as AiCoachResponse);
      }
    } catch {
      setCoachError(
        'Network error reaching /api/coach. Your real local Cyber Safety Profile and recommendations remain active.'
      );
    } finally {
      setCoachLoading(false);
    }
  };

  const topicChartData = profile.topicPerformance.map((t) => ({
    topic: t.topic.replace(' & Permissions', '').replace('Safe Online ', 'Safe '),
    fullTopic: t.topic,
    score: t.score ?? 0,
    tested: t.score !== null,
  }));

  const dimensionChartData = [
    { name: 'Knowledge', score: profile.dimensions.knowledge ?? 0 },
    { name: 'Recognition', score: profile.dimensions.recognition ?? 0 },
    { name: 'Decision-Making', score: profile.dimensions.decision ?? 0 },
  ];

  const hasTestedAnyTopic = profile.topicPerformance.some((t) => t.score !== null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-slate-900/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Personal Analytics & Adaptive Guidance
          </p>
          <h1 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B1020] sm:text-3xl">
            My Cyber Profile & AI Coach
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Every score below is derived strictly from your completed assessments, simulations, escape room stages, labs, and quizzes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleStartAssessment}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1020] px-3.5 py-2 text-xs font-medium text-white shadow-xs hover:bg-slate-800"
          >
            <ClipboardCheck className="h-3.5 w-3.5 text-[#71DCFF]" />
            <span>
              {progress.initialAssessment
                ? 'Retake 6-Scenario Assessment'
                : 'Start Assessment'}
            </span>
          </button>
          {profile.hasActivity && (
            <button
              type="button"
              onClick={onResetProgress}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-900/15 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:border-rose-500/40 hover:text-rose-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Progress</span>
            </button>
          )}
        </div>
      </div>

      {/* Initial 6-Scenario Cyber Safety Assessment */}
      {takingAssessment && currentAssessQ && (
        <SpotlightCard className="overflow-hidden" accent="cyan">
          <div className="warp-mesh-sapphire h-1.5 w-full" aria-hidden="true" />
          <div className="space-y-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-blue-700">
                  Initial Cyber Safety Assessment · Scenario {assessIdx + 1} of{' '}
                  {INITIAL_ASSESSMENT_QUESTIONS.length}
                </div>
                <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1020]">
                  {currentAssessQ.prompt}
                </h2>
              </div>
              <div className="font-mono text-xs text-slate-500">
                {currentAssessQ.topic} · Tests {currentAssessQ.dimension}
              </div>
            </div>

            <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4 text-sm text-[#0B1020]">
              {currentAssessQ.scenario}
            </div>

            <div className="space-y-2.5">
              {currentAssessQ.options.map((opt, idx) => {
                const isSel = selectedChoice === idx;
                const isCorr = idx === currentAssessQ.correctIndex;
                let cls =
                  'border-slate-900/10 bg-white text-[#0B1020] hover:border-blue-600/50 hover:bg-slate-50';
                if (selectedChoice !== null) {
                  if (isCorr) cls = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                  else if (isSel && !isCorr) cls = 'border-rose-600 bg-rose-50 text-rose-950';
                  else cls = 'border-slate-900/10 bg-[#F4F5F7] text-slate-400';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={selectedChoice !== null}
                    onClick={() => handleSelectAssessChoice(idx)}
                    className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-colors ${cls}`}
                  >
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {selectedChoice !== null && (
              <div className="space-y-3 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
                <p className="text-xs leading-relaxed text-slate-700">
                  <strong
                    className={
                      selectedChoice === currentAssessQ.correctIndex
                        ? 'text-emerald-700'
                        : 'text-rose-600'
                    }
                  >
                    {selectedChoice === currentAssessQ.correctIndex
                      ? 'Correct! '
                      : 'Learning Point: '}
                  </strong>
                  {currentAssessQ.explanation}
                </p>
                <button
                  type="button"
                  onClick={handleNextAssess}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B1020] px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
                >
                  <span>
                    {assessIdx + 1 < INITIAL_ASSESSMENT_QUESTIONS.length
                      ? 'Next Scenario'
                      : 'Complete Assessment & Build My Profile (+60 XP)'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#71DCFF]" />
                </button>
              </div>
            )}
          </div>
        </SpotlightCard>
      )}

      {/* 3-Dimension Real Cyber Safety Profile */}
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            label: 'Knowledge',
            value: profile.dimensions.knowledge,
            desc: 'Understanding how cyber threats, UPI rules, and encryption work.',
            tone: 'sky' as const,
          },
          {
            label: 'Recognition',
            value: profile.dimensions.recognition,
            desc: 'Spotting spoofed domains, red flags, and excessive permissions.',
            tone: 'amber' as const,
          },
          {
            label: 'Decision-Making',
            value: profile.dimensions.decision,
            desc: 'Choosing the safest action under urgency and social pressure.',
            tone: 'emerald' as const,
          },
        ].map((dim) => (
          <SpotlightCard key={dim.label} className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <span className="font-display text-base font-semibold text-[#0B1020]">
                {dim.label}
              </span>
              <span className="font-mono text-lg font-bold tabular-nums text-blue-700">
                {dim.value !== null ? `${dim.value}%` : '—'}
              </span>
            </div>
            <CyberProgressBar
              label={dim.value !== null ? 'Demonstrated score' : 'Not yet tested'}
              value={dim.value ?? 0}
              tone={dim.tone}
            />
            <p className="text-xs leading-relaxed text-slate-600">{dim.desc}</p>
          </SpotlightCard>
        ))}
      </div>

      {/* Charts Row: Topic Performance & Knowledge vs Decision-Making */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SpotlightCard className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0B1020]">
                Topic-Wise Performance
              </h3>
              <p className="text-xs text-slate-500">
                Accuracy across all 6 core cybersecurity domains (0% shown for untested topics).
              </p>
            </div>
            <Target className="h-4 w-4 text-blue-600" />
          </div>

          {!hasTestedAnyTopic ? (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#F4F5F7] p-4 text-center">
              <ShieldAlert className="h-7 w-7 text-slate-400" />
              <p className="mt-2 max-w-xs text-xs text-slate-600">
                No topic scores yet. Complete the 6-scenario assessment or any simulation to populate real topic analytics.
              </p>
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={topicChartData}
                  margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="topic"
                    tick={{ fill: '#475569', fontSize: 10 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={46}
                  />
                  <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: 'rgba(15, 23, 42, 0.12)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#0B1020',
                    }}
                    formatter={(val, _name, item) => {
                      const payload = item?.payload as
                        | { tested?: boolean; fullTopic?: string }
                        | undefined;
                      return payload?.tested
                        ? [`${val ?? 0}%`, payload.fullTopic ?? 'Topic']
                        : ['Not yet tested', payload?.fullTopic ?? 'Topic'];
                    }}
                  />
                  <Bar dataKey="score" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </SpotlightCard>

        <SpotlightCard className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[#0B1020]">
                Knowledge vs Recognition vs Decision-Making
              </h3>
              <p className="text-xs text-slate-500">
                Reveals whether you know safety rules intellectually AND apply them under scam pressure.
              </p>
            </div>
            <Brain className="h-4 w-4 text-violet-600" />
          </div>

          {!profile.hasActivity ? (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-[#F4F5F7] p-4 text-center">
              <Brain className="h-7 w-7 text-slate-400" />
              <p className="mt-2 max-w-xs text-xs text-slate-600">
                Your 3-dimension profile will appear here once you complete at least one assessment, quiz, lab, or simulation.
              </p>
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={dimensionChartData}
                  margin={{ top: 8, right: 16, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: 'rgba(15, 23, 42, 0.12)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#0B1020',
                    }}
                    formatter={(val) => [`${val ?? 0}%`, 'Score']}
                  />
                  <Bar dataKey="score" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </SpotlightCard>
      </div>

      {/* AI Personal Cybersecurity Coach */}
      <SpotlightCard className="overflow-hidden" accent="cyan">
        <div className="warp-mesh-orchid h-1.5 w-full" aria-hidden="true" />
        <div className="space-y-5 p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-700">
                <Sparkles className="h-4 w-4" />
                <span>AI Personal Cybersecurity Coach</span>
              </div>
              <h2 className="mt-1 font-display text-xl font-semibold text-[#0B1020]">
                Adaptive Coaching & Personalised Training Plan
              </h2>
              <p className="mt-1 text-xs text-slate-600">
                Analyses your real Cyber Safety Profile, simulation accuracy, and logged mistakes to guide your next training step.
              </p>
            </div>
            <div className="font-mono text-xs tabular-nums text-slate-500">
              Sim Accuracy:{' '}
              <span className="font-semibold text-blue-700">
                {profile.simulationAccuracy !== null
                  ? `${profile.simulationAccuracy}%`
                  : 'No sims yet'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={coachQuestion}
              onChange={(e) => setCoachQuestion(e.target.value)}
              placeholder="Optional: Ask your coach (e.g., 'How can I spot UPI scams faster?')"
              className="flex-1 rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3.5 py-2.5 text-sm text-[#0B1020] placeholder:text-slate-500 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              disabled={coachLoading}
              onClick={handleAskCoach}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0B1020] px-5 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-slate-800 disabled:opacity-50"
            >
              {coachLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#71DCFF]" />
                  <span>Analysing Profile...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-[#71DCFF]" />
                  <span>Generate AI Coaching Plan</span>
                </>
              )}
            </button>
          </div>

          {coachError && (
            <div className="rounded-xl border border-amber-500/35 bg-amber-50 p-3.5 text-xs text-amber-950">
              {coachError}
            </div>
          )}

          {coachResponse ? (
            <div className="space-y-4 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#0B1020]">
                  {coachResponse.headline}
                </h3>
                <span className="font-mono text-[11px] text-slate-500">
                  Coach Model: {coachResponse.model}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">{coachResponse.diagnosis}</p>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5 rounded-xl border border-emerald-600/25 bg-emerald-50 p-3.5">
                  <div className="text-xs font-semibold text-emerald-800">Your Strengths</div>
                  <ul className="space-y-1 text-xs text-emerald-950">
                    {coachResponse.strengths.map((s) => (
                      <li key={s}>• {s}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1.5 rounded-xl border border-amber-600/25 bg-amber-50 p-3.5">
                  <div className="text-xs font-semibold text-amber-800">Priority Gaps</div>
                  <ul className="space-y-1 text-xs text-amber-950">
                    {coachResponse.priorityGaps.map((g) => (
                      <li key={g}>• {g}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-blue-700">Recommended Action Plan</div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {coachResponse.actionPlan.map((step) => (
                    <button
                      key={step.title}
                      type="button"
                      onClick={() => onNavigate(step.targetModule)}
                      className="flex flex-col justify-between rounded-xl border border-slate-900/10 bg-white p-3.5 text-left transition-colors hover:border-blue-600/50"
                    >
                      <div>
                        <div className="text-xs font-semibold text-[#0B1020]">{step.title}</div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                          {step.reason}
                        </p>
                      </div>
                      <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700">
                        Open Module <ArrowRight className="h-3 w-3" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Deterministic Rule-Based Summary always visible before or without AI */
            <div className="flex flex-col gap-3 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-blue-700">
                  Deterministic Profile Recommendation
                </div>
                <div className="text-sm font-semibold text-[#0B1020]">
                  {profile.recommendedNext.title}
                </div>
                <p className="text-xs text-slate-600">{profile.recommendedNext.description}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate(profile.recommendedNext.targetTab)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0B1020] px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
              >
                <span>{profile.recommendedNext.actionLabel}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#71DCFF]" />
              </button>
            </div>
          )}
        </div>
      </SpotlightCard>

      {/* Bottom Row: Mistake Analysis & Full Achievement Badges */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SpotlightCard className="space-y-3 p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h3 className="font-display text-base font-semibold text-[#0B1020]">
              Mistake Analysis & Coaching Focus
            </h3>
          </div>
          {profile.repeatedMistakes.length === 0 ? (
            <p className="text-xs leading-relaxed text-slate-600">
              No repeated mistakes logged yet. Any missed indicators from Cyber Playground simulations or wrong Knowledge Arena answers will appear here for targeted review.
            </p>
          ) : (
            <ul className="space-y-2">
              {profile.repeatedMistakes.map((m) => (
                <li
                  key={m}
                  className="rounded-xl border border-amber-500/30 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950"
                >
                  {m}
                </li>
              ))}
            </ul>
          )}
        </SpotlightCard>

        <SpotlightCard className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-blue-600" />
              <h3 className="font-display text-base font-semibold text-[#0B1020]">
                Achievement Badges
              </h3>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {profile.badges.filter((b) => b.unlocked).length}/{profile.badges.length} unlocked
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {profile.badges.map((badge) => (
              <div
                key={badge.id}
                className={`rounded-xl border p-3 text-xs ${
                  badge.unlocked
                    ? 'border-emerald-600/30 bg-emerald-50 text-emerald-950'
                    : 'border-slate-900/10 bg-[#F4F5F7] text-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-semibold">
                  <span>{badge.title}</span>
                  {badge.unlocked && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                </div>
                <p className="mt-1 text-[11px] opacity-85">{badge.description}</p>
                <div className="mt-1.5 font-mono text-[10px] opacity-75">
                  {badge.unlocked ? 'Unlocked' : badge.requirement}
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
};
