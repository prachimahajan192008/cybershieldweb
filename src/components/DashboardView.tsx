import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  Compass,
  FlaskConical,
  Flame,
  Gamepad2,
  HeartHandshake,
  KeyRound,
  Scale,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { ActiveTab, FraudReport, GamifiedProgress } from '../types';
import { ComputedCyberProfile } from '../utils/profileMetrics';
import {
  AnimatedNumber,
  CyberProgressBar,
  SpotlightCard,
  StaggerSection,
} from './ui/CyberUI';
import { WARP_MESH_PALETTES, WarpCard, WarpCarousel } from './ui/WarpCarousel';

interface DashboardViewProps {
  progress: GamifiedProgress;
  profile: ComputedCyberProfile;
  reports: FraudReport[];
  onNavigate: (tab: ActiveTab) => void;
  onEnterSeniorMode: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  profile,
  reports,
  onNavigate,
  onEnterSeniorMode,
}) => {
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  const today = new Date().toISOString().slice(0, 10);
  const dailyDone = progress.dailyMissionClaimedDate === today;

  const uniqueSims = new Set(progress.simulationOutcomes.map((s) => s.simId)).size;
  const uniqueLabs = new Set(progress.labRecords.map((l) => l.labId)).size;
  const escapeSolved = progress.escapeRoomRecords.some(
    (e) => e.completedStages >= e.totalStages
  );
  const clearedCount = reports.filter(
    (r) => r.manualReview.classification === 'legitimate'
  ).length;
  const unresolvedCount = reports.length - clearedCount;

  const unlockedBadges = profile.badges.filter((b) => b.unlocked);

  // Live CyberShield metrics rendered inside the WebGL2 WarpCarousel B-spline cards
  const warpCards = useMemo<WarpCard[]>(() => {
    const readinessVal =
      profile.overallReadiness !== null
        ? String(profile.overallReadiness)
        : String(Math.max(12, profile.levelProgressPct));

    return [
      {
        title: 'Cyber readiness\nscore',
        value: readinessVal,
        unit: '%',
        footer: `Level ${profile.level} · ${profile.xp} XP earned`,
        detail: 'slider',
        labels: ['Calm', 'Shielded'],
        ...WARP_MESH_PALETTES.sapphire,
      },
      {
        title: 'J.A.R.V.I.S.\ncleared cases',
        value: String(clearedCount).padStart(2, '0'),
        unit: `/${reports.length}`,
        footer: 'Manual review verified',
        detail: 'cross',
        labels: ['Audit', 'in', 'out'],
        ...WARP_MESH_PALETTES.orchid,
      },
      {
        title: 'Training\nchallenges',
        value: String(Math.max(1, profile.completedChallengesCount)).padStart(2, '0'),
        unit: 'xp',
        footer: `${profile.streakDays}-day streak · ${uniqueSims}/5 sims`,
        detail: 'ring',
        ...WARP_MESH_PALETTES.solar,
      },
      {
        title: 'U.L.T.R.O.N.\nactive alerts',
        value: String(unresolvedCount).padStart(2, '0'),
        unit: '!',
        footer: 'Pending analyst review',
        detail: 'wave',
        ...WARP_MESH_PALETTES.crimson,
      },
    ];
  }, [
    profile.overallReadiness,
    profile.levelProgressPct,
    profile.level,
    profile.xp,
    profile.completedChallengesCount,
    profile.streakDays,
    uniqueSims,
    clearedCount,
    unresolvedCount,
    reports.length,
  ]);

  const cardTargets: { label: string; tab: ActiveTab; cta: string }[] = [
    { label: 'Readiness', tab: 'profile', cta: 'Open Cyber Profile' },
    { label: 'J.A.R.V.I.S.', tab: 'protocol', cta: 'Inspect Cleared Cases' },
    { label: 'Simulations', tab: 'playground', cta: 'Launch Cyber Playground' },
    { label: 'U.L.T.R.O.N.', tab: 'protocol', cta: 'Triage Active Alerts' },
  ];

  const activeTarget = cardTargets[activeCardIdx % cardTargets.length];

  return (
    <div className="space-y-7">
      {/* Warp Studio Hero Stage — Split Editorial Copy + Interactive WebGL2 Warp Carousel */}
      <StaggerSection delay={0}>
        <section className="overflow-hidden rounded-3xl border border-slate-900/10 bg-[#F0F0F0] shadow-[0_2px_8px_rgba(15,23,42,0.04),0_20px_48px_-24px_rgba(15,23,42,0.14)]">
          <div className="grid items-stretch lg:grid-cols-12">
            {/* Left Editorial Control Column */}
            <div className="flex flex-col justify-between gap-6 bg-white p-6 sm:p-8 lg:col-span-5 lg:border-r lg:border-slate-900/8">
              <div className="space-y-4">
                <div className="text-xs font-medium text-[#0356E8]">
                  CyberShield · Track 04 Digital Defence & Learning Studio
                </div>
                <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0B1020] sm:text-4xl">
                  Learn. Experience. Recognise. Protect.
                </h1>
                <p className="text-sm leading-relaxed text-slate-600">
                  Experience realistic scam simulations, verify live government and banking websites, and adjudicate false-positive alerts inside the J.A.R.V.I.S. vs U.L.T.R.O.N. Digital Defence Protocol.
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => onNavigate(profile.recommendedNext.targetTab)}
                    className="group inline-flex items-center gap-2 rounded-xl bg-[#0B1020] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#19233C]"
                  >
                    <span>{profile.recommendedNext.actionLabel}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => onNavigate('checker')}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-900/12 bg-white px-4 py-2.5 text-sm font-medium text-[#0B1020] transition-colors hover:border-[#0356E8]/40 hover:bg-slate-50"
                  >
                    <span>Verify Website or SMS</span>
                  </motion.button>
                </div>
              </div>

              {/* Synchronized Warp Ring Controls */}
              <div className="space-y-3 border-t border-slate-900/8 pt-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Drag ring or select live card</span>
                  <button
                    type="button"
                    onClick={() => onNavigate(activeTarget.tab)}
                    className="inline-flex items-center gap-1 font-semibold text-[#0356E8] hover:underline"
                  >
                    <span>{activeTarget.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-1">
                  {cardTargets.map((item, idx) => {
                    const selected = activeCardIdx === idx;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setActiveCardIdx(idx)}
                        className={`truncate rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
                          selected
                            ? 'bg-white text-[#0B1020] shadow-xs'
                            : 'text-slate-500 hover:text-[#0B1020]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right WebGL2 Warp Carousel Optical Stage */}
            <div className="relative flex min-h-[400px] items-center justify-center bg-[#F0F0F0] lg:col-span-7">
              <WarpCarousel
                cards={warpCards}
                index={activeCardIdx}
                onIndexChange={setActiveCardIdx}
                autoplay
                interval={4.2}
                step={1}
                background="#f0f0f0"
                warp={1}
                ariaLabel="CyberShield live readiness and defence telemetry"
                style={{ minHeight: 400, aspectRatio: 'auto' }}
              />
            </div>
          </div>
        </section>
      </StaggerSection>

      {/* Clean 4-Column Studio KPI Strip */}
      <StaggerSection delay={0.05} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SpotlightCard className="p-5" interactive accent="blue">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Defender Level</span>
            <Zap className="h-4 w-4 text-[#0356E8]" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-display text-2xl font-semibold text-[#0B1020]">
              Level <AnimatedNumber value={profile.level} />
            </span>
            <span className="font-mono text-xs font-medium tabular-nums text-[#0356E8]">
              <AnimatedNumber value={profile.xp} suffix=" XP" />
            </span>
          </div>
          <div className="mt-3">
            <CyberProgressBar
              label={`Next level at ${profile.nextLevelXp} XP`}
              value={profile.levelProgressPct}
              tone="sky"
            />
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-5" interactive accent="emerald">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Cyber Readiness</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0B1020]">
            {profile.overallReadiness !== null ? (
              <AnimatedNumber value={profile.overallReadiness} suffix="%" />
            ) : (
              'Unassessed'
            )}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {profile.overallReadiness !== null
              ? 'Computed live from your quiz, lab & simulation results.'
              : 'Take the 6-scenario assessment to measure your baseline.'}
          </p>
        </SpotlightCard>

        <SpotlightCard className="p-5" interactive accent="amber">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Learning Streak</span>
            <Flame className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0B1020]">
            <AnimatedNumber value={profile.streakDays} />{' '}
            {profile.streakDays === 1 ? 'Day' : 'Days'}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {dailyDone
              ? 'Today’s Daily Challenge completed (+50 XP).'
              : 'Complete today’s Daily Challenge in Knowledge Arena.'}
          </p>
        </SpotlightCard>

        <SpotlightCard className="p-5" interactive accent="violet">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Completed Challenges</span>
            <Trophy className="h-4 w-4 text-[#6F15B9]" />
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0B1020]">
            <AnimatedNumber value={profile.completedChallengesCount} />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {unlockedBadges.length} / {profile.badges.length} achievement badges unlocked
          </p>
        </SpotlightCard>
      </StaggerSection>

      {/* Personalised Next Step, Daily Mission & Luminous Senior Citizen Mode Card */}
      <StaggerSection delay={0.1} className="grid gap-4 lg:grid-cols-12">
        <SpotlightCard
          className="flex flex-col justify-between gap-4 p-6 lg:col-span-5"
          interactive
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#0356E8]">
              <Compass className="h-4 w-4" />
              <span>Personalised Next Recommendation</span>
            </div>
            <h2 className="font-display text-lg font-semibold text-[#0B1020]">
              {profile.recommendedNext.title}
            </h2>
            <p className="text-xs leading-relaxed text-slate-600">
              {profile.recommendedNext.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/8 pt-3.5">
            <span className="text-xs text-slate-500">
              Difficulty: <strong className="text-[#0B1020]">{profile.recommendedDifficulty}</strong>
              {profile.weakestTopics.length > 0 && (
                <>
                  {' · '}Focus:{' '}
                  <strong className="text-amber-700">{profile.weakestTopics[0]}</strong>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={() => onNavigate(profile.recommendedNext.targetTab)}
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#0356E8] hover:underline"
            >
              <span>{profile.recommendedNext.actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </SpotlightCard>

        <SpotlightCard
          className="flex flex-col justify-between gap-4 p-6 lg:col-span-3"
          interactive
          accent="amber"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-700">
              <Sparkles className="h-4 w-4" />
              <span>Daily Mission</span>
            </div>
            <h2 className="font-display text-lg font-semibold text-[#0B1020]">
              {dailyDone ? 'Daily Mission Complete' : 'Solve Today’s Scam Drill'}
            </h2>
            <p className="text-xs leading-relaxed text-slate-600">
              {dailyDone
                ? 'You earned today’s +50 XP bonus. Try a 45-second Timed Quiz in Knowledge Arena.'
                : 'Answer today’s featured scenario in Knowledge Arena to claim +50 bonus XP.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('arena')}
            className="group inline-flex items-center justify-center gap-2 rounded-xl border border-slate-900/12 bg-[#F4F5F7] px-3.5 py-2 text-xs font-semibold text-[#0B1020] transition-colors hover:bg-slate-200/70"
          >
            {dailyDone ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Open Knowledge Arena</span>
              </>
            ) : (
              <>
                <span>Launch Daily Challenge</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </SpotlightCard>

        {/* Luminous B-Spline Mesh Accent Card for Senior Citizen Mode */}
        <motion.div
          whileHover={{ y: -3 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="warp-mesh-solar flex flex-col justify-between gap-4 rounded-2xl p-6 text-white shadow-lg lg:col-span-4"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-white/85">
              <HeartHandshake className="h-4 w-4" />
              <span>Accessible Voice Experience · EN / हिन्दी</span>
            </div>
            <h2 className="font-display text-xl font-semibold text-white">
              Senior Citizen Mode
            </h2>
            <p className="text-xs leading-relaxed text-white/90">
              Extra-large readable text, big touch buttons, plain language, and natural spoken Hindi & English voice guidance.
            </p>
          </div>
          <button
            type="button"
            onClick={onEnterSeniorMode}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#0B1020] shadow-sm transition-colors hover:bg-white/90"
          >
            <span>Open Senior Citizen Mode</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </motion.div>
      </StaggerSection>

      {/* 4 Core Gamified Training Modules with Optical Mesh Top Ribbons */}
      <StaggerSection delay={0.14}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#0B1020]">
            Interactive Learning Modules
          </h2>
          <span className="text-xs text-slate-500">Select a studio module to begin</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <SpotlightCard
            className="group flex flex-col justify-between"
            accent="blue"
            onClick={() => onNavigate('playground')}
          >
            <div className="warp-mesh-sapphire h-1.5 w-full" aria-hidden="true" />
            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-[#0356E8]">
                    <Gamepad2 className="h-4 w-4" />
                    <span>Cyber Playground</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {uniqueSims}/5 completed
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#0B1020]">
                  5 Interactive Cybercrime Simulations
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Practice Phishing Detective, UPI Fraud Simulator (QR-to-receive trap), Social Engineering live chat, Fake Job Offer Detective, and Online Shopping Scam Challenge.
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#0356E8]">
                <span>Enter Cyber Playground</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </SpotlightCard>

          <SpotlightCard
            className="group flex flex-col justify-between"
            accent="violet"
            onClick={() => onNavigate('escape')}
          >
            <div className="warp-mesh-orchid h-1.5 w-full" aria-hidden="true" />
            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-[#6F15B9]">
                    <KeyRound className="h-4 w-4" />
                    <span>Cyber Escape Room</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {escapeSolved ? 'Case Closed' : '4 timed stages'}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#0B1020]">
                  Detective Mission: &ldquo;The Missing ₹25,000&rdquo;
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Examine call logs, WhatsApp messages, and SMS alerts inside the Evidence Locker to solve a 4-stage financial fraud mystery before time expires.
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#6F15B9]">
                <span>{escapeSolved ? 'Replay Escape Room' : 'Start Investigation'}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </SpotlightCard>

          <SpotlightCard
            className="group flex flex-col justify-between"
            accent="emerald"
            onClick={() => onNavigate('lab')}
          >
            <div className="warp-mesh-solar h-1.5 w-full" aria-hidden="true" />
            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                    <FlaskConical className="h-4 w-4" />
                    <span>Cyber Lab</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {uniqueLabs}/5 labs tested
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#0B1020]">
                  Safe Hands-On Cybersecurity Experiments
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Dissect spoofed phishing URLs, measure password entropy locally, uncover OSINT digital footprints, explore encryption, and audit risky app permissions.
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <span>Open Cyber Lab</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </SpotlightCard>

          <SpotlightCard
            className="group flex flex-col justify-between"
            accent="rose"
            onClick={() => onNavigate('profile')}
          >
            <div className="warp-mesh-crimson h-1.5 w-full" aria-hidden="true" />
            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold text-rose-700">
                    <Brain className="h-4 w-4" />
                    <span>My Cyber Profile & AI Coach</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-slate-500">
                    {progress.initialAssessment ? 'Baseline Active' : 'Assessment Ready'}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#0B1020]">
                  Knowledge vs Recognition vs Decision-Making
                </h3>
                <p className="text-xs leading-relaxed text-slate-600">
                  Track real performance analytics across 6 security domains, review mistakes, and generate a tailored training plan with your AI Personal Cybersecurity Coach.
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-rose-700">
                <span>View Profile & AI Coach</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </SpotlightCard>
        </div>
      </StaggerSection>

      {/* Bottom Row: Achievements & Live Track 04 Defence Protocol Bridge */}
      <StaggerSection delay={0.18} className="grid gap-4 lg:grid-cols-2">
        <SpotlightCard className="p-6 space-y-4" accent="amber">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-600" />
              <h3 className="font-display text-base font-semibold text-[#0B1020]">
                Recent Achievements
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="text-xs font-semibold text-[#0356E8] hover:underline"
            >
              View all
            </button>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {profile.badges.slice(0, 4).map((badge) => (
              <div
                key={badge.id}
                className={`rounded-xl border p-3 text-xs transition-colors ${
                  badge.unlocked
                    ? 'border-emerald-500/35 bg-emerald-50 text-emerald-950'
                    : 'border-slate-900/8 bg-[#F6F7F9] text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-semibold">
                  <span>{badge.title}</span>
                  {badge.unlocked && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                </div>
                <div className="mt-1 text-[11px] opacity-80">{badge.requirement}</div>
              </div>
            ))}
          </div>
        </SpotlightCard>

        <div className="warp-mesh-sapphire flex flex-col justify-between gap-4 rounded-2xl p-6 text-white shadow-lg">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
              <span className="flex items-center gap-2 font-medium">
                <Scale className="h-4 w-4 text-[#71DCFF]" />
                <span>Track 04 · Confidential Surprise & Doomsday UI</span>
              </span>
              <span className="font-mono tabular-nums text-[#8CF6FF]">
                {clearedCount} J.A.R.V.I.S. · {unresolvedCount} U.L.T.R.O.N.
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold text-white">
              J.A.R.V.I.S. vs U.L.T.R.O.N. Digital Defence Protocol
            </h3>
            <p className="text-xs leading-relaxed text-white/85">
              Inspect suspicious SMS/URLs with transparent JavaScript rules, handle false-positive manual reviews (Legitimate, Suspicious, or Inconclusive), and watch cleared reports animate from U.L.T.R.O.N. into J.A.R.V.I.S. while retaining immutable automated results.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => onNavigate('protocol')}
              className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#0B1020] transition-colors hover:bg-white/90"
            >
              Open Defence Protocol
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => onNavigate('checker')}
              className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white backdrop-blur-xs transition-colors hover:bg-white/20"
            >
              Scan Suspicious Content
            </motion.button>
          </div>
        </div>
      </StaggerSection>
    </div>
  );
};
