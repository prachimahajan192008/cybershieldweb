import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatShortDateTime, UI_COPY } from '../data/i18n';
import { FraudReport, Language, UserRole } from '../types';
import { AnimatedNumber } from './ui/CyberUI';

interface DefenceProtocolViewProps {
  reports: FraudReport[];
  language: Language;
  userRole: UserRole;
  onSelectReport: (report: FraudReport) => void;
  onOpenFalsePositiveDemo: () => void;
  onResetDemoData: () => void;
  onNavigateToChecker: () => void;
}

export const DefenceProtocolView: React.FC<DefenceProtocolViewProps> = ({
  reports,
  language,
  userRole,
  onSelectReport,
  onOpenFalsePositiveDemo,
  onResetDemoData,
  onNavigateToChecker,
}) => {
  const t = UI_COPY[language];

  const {
    jarvisReports,
    ultronReports,
    confirmedSuspiciousCount,
    inconclusiveCount,
    pendingReviewCount,
    reviewRequestedCount,
    automatedFlaggedCount,
    falsePositiveOverridesCount,
    threatLevel,
    threatScore,
    threatExplanation,
    comparisonChartData,
  } = useMemo(() => {
    const jarvis = reports.filter((r) => r.manualReview.classification === 'legitimate');
    // Strictly keep confirmed suspicious, pending, AND inconclusive reports in U.L.T.R.O.N.
    const ultron = reports.filter((r) => r.manualReview.classification !== 'legitimate');

    const confirmedSuspicious = ultron.filter(
      (r) => r.manualReview.classification === 'suspicious'
    ).length;
    const inconclusive = ultron.filter(
      (r) => r.manualReview.classification === 'inconclusive'
    ).length;
    const pending = ultron.filter((r) => r.manualReview.classification === 'pending').length;
    const reviewReq = ultron.filter((r) => r.manualReview.reviewRequested).length;

    const autoFlagged = reports.filter((r) => r.automatedAnalysis.score >= 45).length;
    const fpOverrides = jarvis.filter((r) => r.automatedAnalysis.score >= 45).length;

    const activeHighRisk = ultron.filter(
      (r) =>
        r.manualReview.classification === 'suspicious' ||
        (r.manualReview.classification === 'pending' && r.automatedAnalysis.score >= 70)
    ).length;

    let level: 'Normal' | 'Guarded' | 'Elevated' | 'Critical' = 'Normal';
    if (activeHighRisk >= 3 || ultron.length >= 5) level = 'Critical';
    else if (activeHighRisk >= 2 || ultron.length >= 3) level = 'Elevated';
    else if (ultron.length >= 1) level = 'Guarded';

    const computedThreatScore =
      reports.length === 0
        ? 0
        : Math.min(
            100,
            Math.round(confirmedSuspicious * 26 + pending * 18 + inconclusive * 14)
          );

    const explanation =
      level === 'Critical'
        ? `${activeHighRisk} high-risk/confirmed threats and ${ultron.length} total unresolved items in U.L.T.R.O.N.`
        : level === 'Elevated'
          ? `${activeHighRisk} high-risk threat(s), ${inconclusive} inconclusive hold(s), and ${pending} pending item(s) require attention.`
          : level === 'Guarded'
            ? `${ultron.length} unresolved case(s) active in U.L.T.R.O.N.; ${jarvis.length} verified legitimate case(s) cleared in J.A.R.V.I.S.`
            : 'All reported cases have been reviewed and cleared.';

    const chartData = [
      { name: 'Auto Flagged', count: autoFlagged, fill: '#d97706' },
      { name: 'Manual Cleared', count: jarvis.length, fill: '#059669' },
      { name: 'Confirmed Threat', count: confirmedSuspicious, fill: '#e11d48' },
      { name: 'Inconclusive', count: inconclusive, fill: '#ea580c' },
      { name: 'Pending Review', count: pending, fill: '#2563eb' },
    ];

    return {
      jarvisReports: jarvis,
      ultronReports: ultron,
      confirmedSuspiciousCount: confirmedSuspicious,
      inconclusiveCount: inconclusive,
      pendingReviewCount: pending,
      reviewRequestedCount: reviewReq,
      automatedFlaggedCount: autoFlagged,
      falsePositiveOverridesCount: fpOverrides,
      threatLevel: level,
      threatScore: computedThreatScore,
      threatExplanation: explanation,
      comparisonChartData: chartData,
    };
  }, [reports]);

  const threatColorText =
    threatLevel === 'Critical'
      ? 'text-rose-600'
      : threatLevel === 'Elevated'
        ? 'text-amber-600'
        : threatLevel === 'Guarded'
          ? 'text-blue-600'
          : 'text-emerald-600';

  const threatBarColor =
    threatLevel === 'Critical'
      ? 'bg-rose-600'
      : threatLevel === 'Elevated'
        ? 'bg-amber-500'
        : threatLevel === 'Guarded'
          ? 'bg-blue-600'
          : 'bg-emerald-600';

  return (
    <div className="space-y-6">
      {/* Header & Primary Workspace Actions */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-900/10 pb-5 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-blue-700">
            Track 04 · Cybersecurity & Digital Trust
          </p>
          <h1 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B1020] sm:text-3xl">
            {t.protocolTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {t.protocolSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenFalsePositiveDemo}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-[#0B1020] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#71DCFF]" />
            <span>{t.demoFlowBtn}</span>
          </button>
          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-900/10 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 shadow-xs transition-colors hover:border-slate-900/20 hover:text-[#0B1020]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.resetDemoBtn}</span>
          </button>
        </div>
      </div>

      {/* Interactive Track 04 Verification Guide */}
      <div className="grid gap-3 rounded-2xl border border-slate-900/10 bg-white p-4 shadow-xs sm:grid-cols-3">
        <button
          type="button"
          onClick={onNavigateToChecker}
          className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5 text-left transition-colors hover:border-blue-600/40 hover:bg-white"
        >
          <div className="text-[11px] font-semibold text-blue-700">Step 1 · Phase 1 Rules</div>
          <div className="mt-0.5 text-xs font-semibold text-[#0B1020]">
            Scan With Transparent JS Rules
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            Test a legitimate notice or phishing text and see exact matched terms & weights.
          </p>
        </button>
        <button
          type="button"
          onClick={onOpenFalsePositiveDemo}
          className="rounded-xl border border-amber-500/35 bg-amber-50/60 p-3.5 text-left transition-colors hover:border-amber-600/50 hover:bg-amber-50"
        >
          <div className="text-[11px] font-semibold text-amber-800">
            Step 2 · Confidential Surprise
          </div>
          <div className="mt-0.5 text-xs font-semibold text-[#0B1020]">
            Review False Positive CS-20261208-FP01
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
            Classify as Legitimate, Suspicious, or Inconclusive with a documented reason.
          </p>
        </button>
        <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5 text-left">
          <div className="text-[11px] font-semibold text-emerald-700">
            Step 3 · Doomsday UI Update
          </div>
          <div className="mt-0.5 text-xs font-semibold text-[#0B1020]">
            Watch J.A.R.V.I.S. vs U.L.T.R.O.N. Shift
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            Cleared cases animate to J.A.R.V.I.S. while keeping original automated scores intact; inconclusive stays unresolved.
          </p>
        </div>
      </div>

      {/* Overall Threat Indicator & Automated vs Manual Comparison Strip */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Threat Indicator */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-slate-600">{t.overallThreat}</h2>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                Index <AnimatedNumber value={threatScore} suffix="/100" />
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-3">
              <motion.span
                key={threatLevel}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`font-display text-3xl font-semibold ${threatColorText}`}
              >
                {threatLevel}
              </motion.span>
              <span className="text-xs text-slate-600">
                {ultronReports.length} unresolved · {jarvisReports.length} cleared
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <motion.div
                initial={false}
                animate={{ width: `${Math.max(6, threatScore)}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                className={`h-full rounded-full ${threatBarColor}`}
              />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">{threatExplanation}</p>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-900/10 pt-4">
            <div>
              <div className="text-xs text-slate-500">Auto Flagged</div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-amber-700">
                <AnimatedNumber value={automatedFlaggedCount} />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">FP Overrides</div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-700">
                <AnimatedNumber value={falsePositiveOverridesCount} />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Inconclusive</div>
              <div className="mt-1 font-mono text-lg font-semibold tabular-nums text-orange-700">
                <AnimatedNumber value={inconclusiveCount} />
              </div>
            </div>
          </div>
        </div>

        {/* Automated vs Manual Review Chart */}
        <div className="rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#0B1020]">{t.autoVsManual}</h2>
              <p className="text-xs text-slate-500">
                Original automated rule alerts compared against manual review classifications
              </p>
            </div>
            <div className="font-mono text-xs tabular-nums text-slate-600">
              {reviewRequestedCount} Review Request{reviewRequestedCount === 1 ? '' : 's'} Pending
            </div>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonChartData}
                margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 11 }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#475569', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(15, 23, 42, 0.05)' }}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid rgba(15, 23, 42, 0.12)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#0B1020',
                    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
                  }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {comparisonChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Dual-Column J.A.R.V.I.S. vs U.L.T.R.O.N. Split */}
      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        {/* J.A.R.V.I.S. PANEL — Reviewed & Cleared */}
        <section className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xs">
          <div className="warp-mesh-sapphire h-1.5 w-full" aria-hidden="true" />
          <div className="flex items-start justify-between gap-4 border-b border-slate-900/10 px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <h2 className="text-lg font-semibold text-[#0B1020]">{t.jarvisTitle}</h2>
              </div>
              <p className="mt-1 text-xs text-slate-600">{t.jarvisSubtitle}</p>
            </div>
            <div className="text-right font-mono">
              <div className="text-xl font-semibold tabular-nums text-emerald-600">
                {jarvisReports.length}
              </div>
              <div className="text-[11px] text-slate-500">Cleared</div>
            </div>
          </div>

          <div className="divide-y divide-slate-900/10">
            <AnimatePresence mode="popLayout">
              {jarvisReports.length === 0 ? (
                <motion.div
                  key="jarvis-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-5 py-10 text-center"
                >
                  <p className="text-sm font-medium text-slate-700">No reports cleared yet.</p>
                  <p className="mt-1 text-xs text-slate-500">
                    When a reviewer classifies a false-positive alert as Legitimate, it moves here while retaining its original automated score.
                  </p>
                </motion.div>
              ) : (
                jarvisReports.map((report) => (
                  <motion.article
                    layout
                    key={report.id}
                    initial={{ opacity: 0, x: 18, backgroundColor: 'rgba(16, 185, 129, 0.14)' }}
                    animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(16, 185, 129, 0)' }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                    className="px-5 py-4 transition-colors hover:bg-slate-50/80"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-medium text-emerald-700">
                          {report.referenceId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{report.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="uppercase">{report.contentType}</span>
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-slate-500">
                        Cleared{' '}
                        {report.manualReview.reviewedAt
                          ? formatShortDateTime(report.manualReview.reviewedAt)
                          : ''}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-base font-semibold text-[#0B1020]">
                      {report.title}
                    </h3>

                    {/* Clear Automated vs Manual Distinction */}
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3 py-2 text-xs">
                        <div className="text-slate-500">Original Automated Check</div>
                        <div className="mt-0.5 font-mono font-semibold tabular-nums text-amber-700">
                          {report.automatedAnalysis.score}/100 · {report.automatedAnalysis.verdict}
                        </div>
                      </div>
                      <div className="rounded-xl border border-emerald-600/25 bg-emerald-50 px-3 py-2 text-xs">
                        <div className="text-emerald-800">Manual Review Override</div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-semibold text-emerald-900">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>Legitimate (Cleared)</span>
                        </div>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                      <span className="font-semibold text-[#0B1020]">Reviewer Reason:</span>{' '}
                      {report.manualReview.reason}
                    </p>

                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-slate-500">
                        Reviewer: {report.manualReview.reviewerName}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectReport(report)}
                        className="group inline-flex items-center gap-1 font-medium text-blue-700 transition-colors hover:text-[#0B1020]"
                      >
                        <span>Inspect Audit Trail</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </motion.article>
                ))
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* U.L.T.R.O.N. PANEL — Suspicious & Unresolved */}
        <section className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xs">
          <div className="warp-mesh-crimson h-1.5 w-full" aria-hidden="true" />
          <div className="flex items-start justify-between gap-4 border-b border-slate-900/10 px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-rose-600" />
                <h2 className="text-lg font-semibold text-[#0B1020]">{t.ultronTitle}</h2>
              </div>
              <p className="mt-1 text-xs text-slate-600">{t.ultronSubtitle}</p>
            </div>
            <div className="text-right font-mono">
              <div className="text-xl font-semibold tabular-nums text-rose-600">
                {ultronReports.length}
              </div>
              <div className="text-[11px] text-slate-500">
                {confirmedSuspiciousCount} confirmed · {inconclusiveCount} inconclusive ·{' '}
                {pendingReviewCount} pending
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-900/10">
            <AnimatePresence mode="popLayout">
              {ultronReports.length === 0 ? (
                <motion.div
                  key="ultron-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-5 py-10 text-center"
                >
                  <p className="text-sm font-medium text-slate-700">
                    Zero suspicious or unresolved threats in U.L.T.R.O.N.
                  </p>
                  <button
                    type="button"
                    onClick={onNavigateToChecker}
                    className="mt-3 rounded-xl bg-[#0B1020] px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
                  >
                    Analyze New Content
                  </button>
                </motion.div>
              ) : (
                ultronReports.map((report) => {
                  const isInconclusive = report.manualReview.classification === 'inconclusive';
                  const isConfirmed = report.manualReview.classification === 'suspicious';
                  const isReviewRequested =
                    report.manualReview.reviewRequested &&
                    report.manualReview.classification === 'pending';

                  return (
                    <motion.article
                      layout
                      key={report.id}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -24, scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                      className="px-5 py-4 transition-colors hover:bg-slate-50/80"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-medium text-rose-600">
                            {report.referenceId}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{report.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="uppercase">{report.contentType}</span>
                        </div>
                        <span
                          className={`font-semibold ${
                            isConfirmed
                              ? 'text-rose-600'
                              : isInconclusive
                                ? 'text-amber-700'
                                : isReviewRequested
                                  ? 'text-blue-700'
                                  : 'text-slate-600'
                          }`}
                        >
                          {report.status}
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-base font-semibold text-[#0B1020]">
                        {report.title}
                      </h3>

                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3 py-2 text-xs">
                          <div className="text-slate-500">Original Automated Check</div>
                          <div className="mt-0.5 font-mono font-semibold tabular-nums text-rose-700">
                            {report.automatedAnalysis.score}/100 · {report.automatedAnalysis.verdict}
                          </div>
                        </div>
                        <div
                          className={`rounded-xl border px-3 py-2 text-xs ${
                            isConfirmed
                              ? 'border-rose-600/25 bg-rose-50'
                              : isInconclusive
                                ? 'border-amber-600/25 bg-amber-50'
                                : 'border-slate-900/10 bg-[#F4F5F7]'
                          }`}
                        >
                          <div className="text-slate-500">Manual Review State</div>
                          <div className="mt-0.5 flex items-center gap-1.5 font-semibold text-[#0B1020]">
                            {isConfirmed && (
                              <>
                                <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                                <span className="text-rose-900">Confirmed Suspicious</span>
                              </>
                            )}
                            {isInconclusive && (
                              <>
                                <HelpCircle className="h-3.5 w-3.5 shrink-0 text-amber-700" />
                                <span className="text-amber-900">
                                  Inconclusive (Kept Unresolved)
                                </span>
                              </>
                            )}
                            {!isConfirmed && !isInconclusive && (
                              <span
                                className={
                                  isReviewRequested ? 'text-blue-700' : 'text-slate-700'
                                }
                              >
                                {isReviewRequested
                                  ? 'False-Positive Review Requested'
                                  : 'Awaiting Manual Review'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {report.manualReview.reason ? (
                        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                          <span className="font-semibold text-[#0B1020]">Reviewer Note:</span>{' '}
                          {report.manualReview.reason}
                        </p>
                      ) : report.manualReview.reviewRequestReason ? (
                        <p className="mt-2.5 text-xs leading-relaxed text-blue-900">
                          <span className="font-semibold text-blue-700">Citizen Dispute:</span>{' '}
                          {report.manualReview.reviewRequestReason}
                        </p>
                      ) : (
                        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                          {report.automatedAnalysis.summary}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="font-mono text-[11px] tabular-nums text-slate-500">
                          Updated {formatShortDateTime(report.updatedAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectReport(report)}
                          className="group inline-flex items-center gap-1.5 rounded-lg border border-slate-900/15 bg-white px-3 py-1.5 font-medium text-[#0B1020] shadow-2xs transition-colors hover:border-[#0B1020] hover:bg-[#0B1020] hover:text-white"
                        >
                          <span>
                            {userRole === 'reviewer'
                              ? 'Classify & Review'
                              : 'View / Request Review'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </button>
                      </div>
                    </motion.article>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>
    </div>
  );
};
