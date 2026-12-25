import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  CheckCircle2,
  Clock,
  Flame,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  ARENA_QUESTIONS,
  getDailyChallengeQuestion,
  SAMPLE_LEADERBOARD,
} from '../data/arenaData';
import {
  ArenaMode,
  ArenaQuestion,
  GamifiedProgress,
  QuizAttemptRecord,
} from '../types';
import { ComputedCyberProfile } from '../utils/profileMetrics';
import {
  CyberProgressBar,
  EducationalDemoNotice,
  SpotlightCard,
} from './ui/CyberUI';

interface KnowledgeArenaViewProps {
  progress: GamifiedProgress;
  profile: ComputedCyberProfile;
  onRecordQuizAttempt: (attempt: QuizAttemptRecord) => void;
  onClaimDailyMission: (bonusXp: number) => void;
}

type ModeFilter = 'All Mix' | ArenaMode | 'Timed Blitz' | 'Retry Incorrect';
type DifficultyFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';

const MODE_OPTIONS: ModeFilter[] = [
  'All Mix',
  'Identify the Scam',
  'Spot the Red Flags',
  'Myth vs Fact',
  'Match Attack to Technique',
  'Scenario Challenge',
  'Timed Blitz',
  'Retry Incorrect',
];

export const KnowledgeArenaView: React.FC<KnowledgeArenaViewProps> = ({
  progress,
  profile,
  onRecordQuizAttempt,
  onClaimDailyMission,
}) => {
  const today = new Date().toISOString().slice(0, 10);
  const dailyQuestion = useMemo(() => getDailyChallengeQuestion(), []);
  const dailyClaimed = progress.dailyMissionClaimedDate === today;

  const [dailySelected, setDailySelected] = useState<number | null>(null);
  const [modeFilter, setModeFilter] = useState<ModeFilter>('All Mix');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('All');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // Timed Blitz state
  const [blitzActive, setBlitzActive] = useState(false);
  const [blitzTimeLeft, setBlitzTimeLeft] = useState(45);
  const [blitzCorrect, setBlitzCorrect] = useState(0);
  const [blitzAttempted, setBlitzAttempted] = useState(0);
  const [blitzFinished, setBlitzFinished] = useState(false);

  // Unique question IDs currently needing retry (latest attempt was incorrect)
  const retryQuestionIds = useMemo(() => {
    const latestByQ = new Map<string, boolean>();
    // progress.quizAttempts is newest-first
    for (const att of progress.quizAttempts) {
      if (!latestByQ.has(att.questionId)) {
        latestByQ.set(att.questionId, att.isCorrect);
      }
    }
    const missed: string[] = [];
    for (const [qId, isCorrect] of latestByQ.entries()) {
      if (!isCorrect) missed.push(qId);
    }
    return missed;
  }, [progress.quizAttempts]);

  const filteredQuestions = useMemo<ArenaQuestion[]>(() => {
    if (modeFilter === 'Retry Incorrect') {
      return ARENA_QUESTIONS.filter((q) => retryQuestionIds.includes(q.id));
    }
    return ARENA_QUESTIONS.filter((q) => {
      const modeOk =
        modeFilter === 'All Mix' || modeFilter === 'Timed Blitz' || q.mode === modeFilter;
      const diffOk = difficultyFilter === 'All' || q.difficulty === difficultyFilter;
      return modeOk && diffOk;
    });
  }, [modeFilter, difficultyFilter, retryQuestionIds]);

  const safeIndex =
    filteredQuestions.length > 0 ? questionIndex % filteredQuestions.length : 0;
  const currentQuestion = filteredQuestions[safeIndex] ?? null;

  useEffect(() => {
    setQuestionIndex(0);
    setSelectedOption(null);
    if (modeFilter !== 'Timed Blitz') {
      setBlitzActive(false);
      setBlitzFinished(false);
    }
  }, [modeFilter, difficultyFilter]);

  useEffect(() => {
    if (!blitzActive) return;
    if (blitzTimeLeft <= 0) {
      setBlitzActive(false);
      setBlitzFinished(true);
      return;
    }
    const timer = window.setInterval(() => {
      setBlitzTimeLeft((prev) => {
        if (prev <= 1) {
          setBlitzActive(false);
          setBlitzFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [blitzActive, blitzTimeLeft]);

  const startBlitz = () => {
    setBlitzTimeLeft(45);
    setBlitzCorrect(0);
    setBlitzAttempted(0);
    setBlitzFinished(false);
    setBlitzActive(true);
    setQuestionIndex(0);
    setSelectedOption(null);
  };

  const handleAnswer = (idx: number) => {
    if (!currentQuestion || selectedOption !== null) return;
    if (modeFilter === 'Timed Blitz' && !blitzActive) return;

    const isCorrect = idx === currentQuestion.correctIndex;
    const xpEarned = isCorrect ? currentQuestion.xpReward : 5;
    setSelectedOption(idx);

    if (modeFilter === 'Timed Blitz') {
      setBlitzAttempted((prev) => prev + 1);
      if (isCorrect) setBlitzCorrect((prev) => prev + 1);
    }

    onRecordQuizAttempt({
      id: `qa-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      questionId: currentQuestion.id,
      questionPrompt: currentQuestion.prompt,
      topic: currentQuestion.topic,
      mode: currentQuestion.mode,
      difficulty: currentQuestion.difficulty,
      dimension: currentQuestion.dimension,
      selectedIndex: idx,
      correctIndex: currentQuestion.correctIndex,
      isCorrect,
      xpEarned,
      completedAt: new Date().toISOString(),
    });
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setQuestionIndex((prev) => prev + 1);
  };

  const handleDailySelect = (idx: number) => {
    if (dailySelected !== null) return;
    setDailySelected(idx);
    const isCorrect = idx === dailyQuestion.correctIndex;
    onRecordQuizAttempt({
      id: `daily-${Date.now().toString(36)}`,
      questionId: dailyQuestion.id,
      questionPrompt: dailyQuestion.prompt,
      topic: dailyQuestion.topic,
      mode: dailyQuestion.mode,
      difficulty: dailyQuestion.difficulty,
      dimension: dailyQuestion.dimension,
      selectedIndex: idx,
      correctIndex: dailyQuestion.correctIndex,
      isCorrect,
      xpEarned: isCorrect ? 30 : 10,
      completedAt: new Date().toISOString(),
    });
    if (!dailyClaimed && isCorrect) {
      onClaimDailyMission(50);
    }
  };

  const leaderboardRows = useMemo(() => {
    const merged = [
      ...SAMPLE_LEADERBOARD.map((s) => ({
        id: s.id,
        name: s.name,
        city: s.city,
        xp: s.xp,
        level: Math.floor(s.xp / 150) + 1,
        streakDays: s.streakDays,
        isUser: false,
      })),
      {
        id: 'current-user',
        name: 'You (Live Progress)',
        city: 'Active Learner',
        xp: profile.xp,
        level: profile.level,
        streakDays: profile.streakDays,
        isUser: true,
      },
    ];
    return merged.sort((a, b) => b.xp - a.xp);
  }, [profile.xp, profile.level, profile.streakDays]);

  const totalAttempts = progress.quizAttempts.length;
  const totalCorrect = progress.quizAttempts.filter((a) => a.isCorrect).length;
  const arenaAccuracy =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-slate-900/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Adaptive Cyber Drills · Multi-Mode Practice
          </p>
          <h1 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B1020] sm:text-3xl">
            Cyber Knowledge Arena
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Sharpen scam recognition, myth-busting, and decision speed across Beginner, Intermediate, and Advanced challenges.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums text-slate-700">
          <span className="flex items-center gap-1.5">
            <Zap className="h-3.5 w-3.5 text-blue-600" />
            {profile.xp} XP · Lvl {profile.level}
          </span>
          <span className="text-slate-400">·</span>
          <span className="flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-amber-600" />
            {profile.streakDays}d streak
          </span>
          <span className="text-slate-400">·</span>
          <span>
            Accuracy: {arenaAccuracy !== null ? `${arenaAccuracy}%` : 'No drills yet'}
          </span>
        </div>
      </div>

      <EducationalDemoNotice message="All quiz cases use realistic fictional scenarios. Your XP, streak, accuracy, and Retry Incorrect queue update live from your actual answers." />

      {/* Daily Challenge Card */}
      <SpotlightCard className="overflow-hidden">
        <div className="warp-mesh-solar h-1.5 w-full" aria-hidden="true" />
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                <Sparkles className="h-4 w-4 text-amber-600" />
                <span>Daily Cybersecurity Challenge · {today}</span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-600">{dailyQuestion.topic}</span>
              </div>
              <h2 className="mt-1 font-display text-lg font-semibold text-[#0B1020]">
                {dailyQuestion.prompt}
              </h2>
            </div>
            <div className="shrink-0 font-mono text-xs font-semibold tabular-nums">
              {dailyClaimed ? (
                <span className="flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Daily +50 XP Claimed
                </span>
              ) : (
                <span className="text-blue-700">Bonus Reward: +50 XP</span>
              )}
            </div>
          </div>

          <p className="mt-3 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5 text-sm leading-relaxed text-[#0B1020]">
            {dailyQuestion.scenario}
          </p>

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {dailyQuestion.options.map((opt, idx) => {
              const isSelected = dailySelected === idx;
              const isCorrect = idx === dailyQuestion.correctIndex;
              let btnClass =
                'border-slate-900/10 bg-white text-[#0B1020] hover:border-blue-600/50 hover:bg-slate-50';
              if (dailySelected !== null) {
                if (isCorrect) {
                  btnClass = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                } else if (isSelected && !isCorrect) {
                  btnClass = 'border-rose-600 bg-rose-50 text-rose-950';
                } else {
                  btnClass = 'border-slate-900/10 bg-[#F4F5F7] text-slate-400';
                }
              }
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={dailySelected !== null}
                  onClick={() => handleDailySelect(idx)}
                  className={`rounded-xl border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-colors ${btnClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {dailySelected !== null && (
            <div className="mt-3 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5 text-xs leading-relaxed text-slate-700">
              <span
                className={`font-semibold ${
                  dailySelected === dailyQuestion.correctIndex
                    ? 'text-emerald-700'
                    : 'text-rose-600'
                }`}
              >
                {dailySelected === dailyQuestion.correctIndex ? 'Correct! ' : 'Not quite. '}
              </span>
              {dailyQuestion.explanation}{' '}
              <span className="font-medium text-blue-700">Tip: {dailyQuestion.safetyTip}</span>
            </div>
          )}
        </div>
      </SpotlightCard>

      {/* Arena Filters & Mode Controls */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {MODE_OPTIONS.map((mode) => {
            const active = modeFilter === mode;
            const retryBadge = mode === 'Retry Incorrect' ? ` (${retryQuestionIds.length})` : '';
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setModeFilter(mode)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#0B1020] bg-[#0B1020] text-white'
                    : 'border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25 hover:text-[#0B1020]'
                }`}
              >
                {mode === 'Timed Blitz' ? 'Timed Quiz (45s)' : mode}
                {retryBadge}
              </button>
            );
          })}
        </div>

        {modeFilter !== 'Retry Incorrect' && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-500">Difficulty:</span>
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as DifficultyFilter[]).map(
                (diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficultyFilter(diff)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      difficultyFilter === diff
                        ? 'bg-[#0B1020] text-white'
                        : 'text-slate-600 hover:text-[#0B1020]'
                    }`}
                  >
                    {diff}
                  </button>
                )
              )}
            </div>
            <span className="text-slate-500">
              Recommended level for you:{' '}
              <span className="font-semibold text-blue-700">{profile.recommendedDifficulty}</span>
            </span>
          </div>
        )}
      </div>

      {/* Main Active Question Stage */}
      <SpotlightCard className="p-6">
        {modeFilter === 'Timed Blitz' && !blitzActive && !blitzFinished ? (
          <div className="space-y-4 py-8 text-center">
            <Clock className="mx-auto h-10 w-10 text-blue-600" />
            <h2 className="font-display text-xl font-semibold text-[#0B1020]">
              45-Second Timed Cyber Blitz
            </h2>
            <p className="mx-auto max-w-md text-sm text-slate-600">
              Answer as many real-world scam recognition and defence questions as accurately as possible before the 45-second timer hits zero.
            </p>
            <button
              type="button"
              onClick={startBlitz}
              className="rounded-xl bg-[#0B1020] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
            >
              Start 45s Timed Quiz
            </button>
          </div>
        ) : modeFilter === 'Timed Blitz' && blitzFinished ? (
          <div className="space-y-4 py-8 text-center">
            <Trophy className="mx-auto h-10 w-10 text-amber-500" />
            <h2 className="font-display text-xl font-semibold text-[#0B1020]">
              Timed Blitz Complete
            </h2>
            <p className="font-mono text-sm tabular-nums text-slate-700">
              Correct: <span className="font-semibold text-emerald-700">{blitzCorrect}</span> /{' '}
              {blitzAttempted} attempted · Accuracy:{' '}
              {blitzAttempted > 0
                ? `${Math.round((blitzCorrect / blitzAttempted) * 100)}%`
                : '0%'}
            </p>
            <button
              type="button"
              onClick={startBlitz}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1020] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              Play Timed Blitz Again
            </button>
          </div>
        ) : !currentQuestion ? (
          <div className="space-y-3 py-10 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h2 className="font-display text-lg font-semibold text-[#0B1020]">
              {modeFilter === 'Retry Incorrect'
                ? 'Zero Unresolved Mistakes!'
                : 'No questions match this filter.'}
            </h2>
            <p className="text-sm text-slate-600">
              {modeFilter === 'Retry Incorrect'
                ? 'Every question you have attempted is currently answered correctly. Switch back to All Mix to tackle more drills.'
                : 'Try selecting All difficulties or another challenge mode.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setModeFilter('All Mix');
                setDifficultyFilter('All');
              }}
              className="rounded-xl border border-slate-900/15 bg-white px-4 py-2 text-xs font-medium text-[#0B1020] hover:bg-slate-50"
            >
              Return to All Mix
            </button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${modeFilter}-${currentQuestion.id}-${safeIndex}`}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.22 }}
              className="space-y-5"
            >
              {/* Timed Blitz Live Bar */}
              {modeFilter === 'Timed Blitz' && blitzActive && (
                <div className="flex items-center justify-between rounded-xl border border-blue-600/25 bg-blue-50 px-4 py-2.5 font-mono text-xs tabular-nums">
                  <span className="flex items-center gap-2 text-blue-900">
                    <Clock className="h-4 w-4 text-blue-700" />
                    Time Left: <strong className="text-[#0B1020]">{blitzTimeLeft}s</strong>
                  </span>
                  <span className="text-slate-700">
                    Score: <strong className="text-emerald-700">{blitzCorrect}</strong> /{' '}
                    {blitzAttempted}
                  </span>
                </div>
              )}

              {/* Question Meta Row (Zero-pill plain metadata) */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-blue-700">{currentQuestion.mode}</span>
                  <span className="text-slate-300">·</span>
                  <span>{currentQuestion.topic}</span>
                  <span className="text-slate-300">·</span>
                  <span>{currentQuestion.difficulty}</span>
                  <span className="text-slate-300">·</span>
                  <span className="capitalize">Tests {currentQuestion.dimension}</span>
                </div>
                <div className="font-mono tabular-nums text-slate-600">
                  Q{safeIndex + 1}/{filteredQuestions.length} · +{currentQuestion.xpReward} XP
                </div>
              </div>

              <div>
                <h2 className="font-display text-lg font-semibold text-[#0B1020] sm:text-xl">
                  {currentQuestion.prompt}
                </h2>
                <div className="mt-3 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4 text-sm leading-relaxed text-[#0B1020]">
                  {currentQuestion.scenario}
                </div>
              </div>

              <div className="space-y-2.5">
                {currentQuestion.options.map((option, idx) => {
                  const isSelected = selectedOption === idx;
                  const isCorrect = idx === currentQuestion.correctIndex;
                  let style =
                    'border-slate-900/10 bg-white text-[#0B1020] hover:border-blue-600/50 hover:bg-slate-50';

                  if (selectedOption !== null) {
                    if (isCorrect) {
                      style = 'border-emerald-600 bg-emerald-50 text-emerald-950 font-medium';
                    } else if (isSelected && !isCorrect) {
                      style = 'border-rose-600 bg-rose-50 text-rose-950';
                    } else {
                      style = 'border-slate-900/10 bg-[#F4F5F7] text-slate-400';
                    }
                  }

                  return (
                    <motion.button
                      key={idx}
                      type="button"
                      disabled={selectedOption !== null}
                      whileHover={selectedOption === null ? { x: 4 } : undefined}
                      whileTap={selectedOption === null ? { scale: 0.99 } : undefined}
                      onClick={() => handleAnswer(idx)}
                      className={`flex w-full items-start justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${style}`}
                    >
                      <span className="leading-relaxed">
                        <span className="mr-2 font-mono text-xs text-slate-400">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {option}
                      </span>
                      {selectedOption !== null && isCorrect && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      )}
                      {selectedOption !== null && isSelected && !isCorrect && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                  className="space-y-2 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4"
                >
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span
                      className={
                        selectedOption === currentQuestion.correctIndex
                          ? 'text-emerald-700'
                          : 'text-rose-600'
                      }
                    >
                      {selectedOption === currentQuestion.correctIndex
                        ? `Correct! +${currentQuestion.xpReward} XP earned`
                        : 'Incorrect — Added to your Retry Incorrect queue (+5 XP for reviewing)'}
                    </span>
                    <span className="font-mono text-slate-500">
                      Dimension: {currentQuestion.dimension}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">
                    {currentQuestion.explanation}
                  </p>
                  <p className="text-xs font-medium text-blue-700">
                    Key Defence Rule: {currentQuestion.safetyTip}
                  </p>
                  <div className="pt-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={handleNextQuestion}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0B1020] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800"
                    >
                      <RefreshCw className="h-3.5 w-3.5 text-[#71DCFF]" />
                      Next Challenge
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </SpotlightCard>

      {/* Bottom 2-Column Section: Leaderboard & Recent Drill History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SpotlightCard className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" />
              <h3 className="font-display text-base font-semibold text-[#0B1020]">
                Arena Leaderboard
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">Sample peers + your live XP</span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-900/10 text-slate-500">
                  <th className="pb-2 font-medium">Rank</th>
                  <th className="pb-2 font-medium">Defender</th>
                  <th className="pb-2 text-right font-medium">Level</th>
                  <th className="pb-2 text-right font-medium">Streak</th>
                  <th className="pb-2 text-right font-medium">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/10">
                {leaderboardRows.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={
                      row.isUser
                        ? 'bg-blue-50 font-semibold text-[#0B1020]'
                        : 'text-slate-700'
                    }
                  >
                    <td className="py-2.5 font-mono tabular-nums text-slate-500">#{idx + 1}</td>
                    <td className="py-2.5">
                      <div>{row.name}</div>
                      <div className="text-[11px] text-slate-500">{row.city}</div>
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums">Lvl {row.level}</td>
                    <td className="py-2.5 text-right font-mono tabular-nums">{row.streakDays}d</td>
                    <td className="py-2.5 text-right font-mono font-semibold tabular-nums text-blue-700">
                      {row.xp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-blue-600" />
              <h3 className="font-display text-base font-semibold text-[#0B1020]">
                Recent Arena Attempts
              </h3>
            </div>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {totalCorrect}/{totalAttempts} correct
            </span>
          </div>

          <div className="mt-3">
            <CyberProgressBar
              label={`Level ${profile.level} Progress (${profile.xp} / ${profile.nextLevelXp} XP)`}
              value={profile.levelProgressPct}
              tone="sky"
            />
          </div>

          {progress.quizAttempts.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center py-6 text-center">
              <ShieldAlert className="h-7 w-7 text-slate-400" />
              <p className="mt-2 text-xs text-slate-500">
                Complete your first Knowledge Arena question above to start logging real performance data.
              </p>
            </div>
          ) : (
            <div className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1">
              {progress.quizAttempts.slice(0, 8).map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium text-[#0B1020]">
                      {attempt.questionPrompt}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {attempt.topic} · {attempt.mode} · {attempt.difficulty}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 font-mono font-semibold tabular-nums ${
                      attempt.isCorrect ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {attempt.isCorrect ? `+${attempt.xpEarned} XP` : 'Missed'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </SpotlightCard>
      </div>
    </div>
  );
};
