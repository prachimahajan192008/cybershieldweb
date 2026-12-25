import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  Scale,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { defangUrls } from '../engine/scamRules';
import { formatShortDateTime } from '../data/i18n';
import { FraudReport, ManualClassification, UserRole } from '../types';

interface ReportReviewModalProps {
  report: FraudReport;
  userRole: UserRole;
  onSwitchRole: (role: UserRole) => void;
  onClose: () => void;
  onRequestReview: (reportId: string, reason: string) => void;
  onSubmitManualReview: (
    reportId: string,
    classification: Exclude<ManualClassification, 'pending'>,
    reviewerName: string,
    reason: string
  ) => void;
}

export const ReportReviewModal: React.FC<ReportReviewModalProps> = ({
  report,
  userRole,
  onSwitchRole,
  onClose,
  onRequestReview,
  onSubmitManualReview,
}) => {
  const [citizenReason, setCitizenReason] = useState(
    report.manualReview.reviewRequestReason ||
      'I believe the automated rules flagged a legitimate message. Please verify the official domain and context.'
  );
  const [selectedClassification, setSelectedClassification] = useState<
    Exclude<ManualClassification, 'pending'>
  >(
    report.manualReview.classification === 'pending'
      ? 'legitimate'
      : report.manualReview.classification
  );
  const [reviewerName, setReviewerName] = useState(
    report.manualReview.reviewerName || 'Analyst P. Mahajan'
  );
  const [reviewerReason, setReviewerReason] = useState(report.manualReview.reason || '');
  const [errorMessage, setErrorMessage] = useState('');

  const isCleared = report.manualReview.classification === 'legitimate';

  const handleCitizenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (citizenReason.trim().length < 10) {
      setErrorMessage(
        'Please enter at least 10 characters explaining why this result needs manual review.'
      );
      return;
    }
    setErrorMessage('');
    onRequestReview(report.id, citizenReason.trim());
  };

  const handleReviewerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewerReason.trim().length < 12) {
      setErrorMessage('Please document a clear reviewer justification (at least 12 characters).');
      return;
    }
    if (reviewerName.trim().length < 2) {
      setErrorMessage('Please enter the reviewer name.');
      return;
    }
    setErrorMessage('');
    onSubmitManualReview(
      report.id,
      selectedClassification,
      reviewerName.trim(),
      reviewerReason.trim()
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-900/10 bg-white text-[#0B1020] shadow-2xl"
      >
        <div
          className={`h-1.5 w-full ${isCleared ? 'warp-mesh-sapphire' : 'warp-mesh-crimson'}`}
          aria-hidden="true"
        />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-900/10 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono font-medium text-blue-700">{report.referenceId}</span>
              <span aria-hidden="true">·</span>
              <span>{report.category}</span>
              <span aria-hidden="true">·</span>
              <span className="uppercase">{report.contentType}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  isCleared
                    ? 'font-semibold text-emerald-700'
                    : report.manualReview.classification === 'inconclusive'
                      ? 'font-semibold text-amber-700'
                      : 'font-semibold text-rose-600'
                }
              >
                Active Panel:{' '}
                {isCleared ? 'J.A.R.V.I.S. (Cleared)' : 'U.L.T.R.O.N. (Suspicious / Unresolved)'}
              </span>
            </div>
            <h2
              id="review-modal-title"
              className="mt-1.5 font-display text-xl font-semibold text-[#0B1020]"
            >
              {report.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close review panel"
            className="shrink-0 rounded-xl border border-slate-900/10 bg-white p-2 text-slate-500 transition-colors hover:border-slate-900/20 hover:bg-slate-100 hover:text-[#0B1020]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Defanged Reported Content */}
          <section>
            <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
              <span className="font-semibold text-[#0B1020]">
                Reported Message / Content (Links Defanged)
              </span>
              <span className="font-mono tabular-nums">Incident Date: {report.incidentDate}</span>
            </div>
            <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4 font-mono text-sm leading-relaxed text-slate-800">
              {defangUrls(report.content)}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span>
                Target:{' '}
                <strong className="font-mono font-medium text-[#0B1020]">
                  {defangUrls(report.suspectedTarget || 'Not specified')}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Reported Loss: ₹{report.financialLoss.toLocaleString('en-IN')}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Status: <strong className="font-semibold text-[#0B1020]">{report.status}</strong>
              </span>
            </div>
          </section>

          {/* Side-by-side Distinction: Automated Result (Immutable) vs Manual Review */}
          <section className="grid gap-4 md:grid-cols-2">
            {/* Immutable Automated Check */}
            <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600">
                  Automated Rule Check (Immutable Original)
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {formatShortDateTime(report.automatedAnalysis.analyzedAt)}
                </span>
              </div>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="font-mono text-2xl font-semibold tabular-nums text-[#0B1020]">
                  {report.automatedAnalysis.score}/100
                </span>
                <span
                  className={`text-sm font-semibold ${
                    report.automatedAnalysis.score >= 70
                      ? 'text-rose-600'
                      : report.automatedAnalysis.score >= 45
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                  }`}
                >
                  {report.automatedAnalysis.verdict}
                </span>
                <span className="text-xs text-slate-500">
                  · {report.automatedAnalysis.confidence} Confidence
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {report.automatedAnalysis.falsePositiveRiskNote}
              </p>

              <div className="mt-3 space-y-2 border-t border-slate-900/10 pt-3">
                <div className="text-xs font-semibold text-[#0B1020]">
                  Triggered JS Rules ({report.automatedAnalysis.triggeredRules.length})
                </div>
                {report.automatedAnalysis.triggeredRules.length === 0 ? (
                  <p className="text-xs text-slate-500">No predefined JavaScript rules triggered.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {report.automatedAnalysis.triggeredRules.map((rule) => (
                      <li key={rule.id} className="text-xs text-slate-700">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#0B1020]">{rule.name}</span>
                          <span className="font-mono font-semibold tabular-nums text-amber-700">
                            +{rule.weight}
                          </span>
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-500">
                          Matched: {rule.matchedTerms.join(', ')}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Manual Human Review */}
            <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-700">
                  Manual Human Review (Authoritative)
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-500">
                  {report.manualReview.reviewedAt
                    ? formatShortDateTime(report.manualReview.reviewedAt)
                    : 'Not yet classified'}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2">
                {report.manualReview.classification === 'legitimate' && (
                  <>
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    <span className="text-base font-semibold text-emerald-800">
                      Legitimate — Cleared (J.A.R.V.I.S.)
                    </span>
                  </>
                )}
                {report.manualReview.classification === 'suspicious' && (
                  <>
                    <ShieldAlert className="h-5 w-5 text-rose-600" />
                    <span className="text-base font-semibold text-rose-800">
                      Suspicious — Confirmed Threat (U.L.T.R.O.N.)
                    </span>
                  </>
                )}
                {report.manualReview.classification === 'inconclusive' && (
                  <>
                    <HelpCircle className="h-5 w-5 text-amber-600" />
                    <span className="text-base font-semibold text-amber-800">
                      Inconclusive — Unresolved (U.L.T.R.O.N.)
                    </span>
                  </>
                )}
                {report.manualReview.classification === 'pending' && (
                  <>
                    <Clock className="h-5 w-5 text-slate-500" />
                    <span className="text-base font-semibold text-[#0B1020]">
                      Awaiting Reviewer Classification
                    </span>
                  </>
                )}
              </div>

              {report.manualReview.reviewRequested && (
                <div className="mt-3 border-t border-slate-900/10 pt-3 text-xs">
                  <div className="font-semibold text-amber-800">Citizen Review Request</div>
                  <p className="mt-1 leading-relaxed text-slate-700">
                    {report.manualReview.reviewRequestReason}
                  </p>
                </div>
              )}

              {report.manualReview.reason ? (
                <div className="mt-3 border-t border-slate-900/10 pt-3 text-xs">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="font-semibold text-[#0B1020]">Documented Reviewer Reason</span>
                    <span>{report.manualReview.reviewerName}</span>
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-700">
                    {report.manualReview.reason}
                  </p>
                </div>
              ) : (
                <p className="mt-3 border-t border-slate-900/10 pt-3 text-xs leading-relaxed text-slate-600">
                  No manual decision recorded yet. Automated results remain active under U.L.T.R.O.N. until a reviewer adjudicates the case.
                </p>
              )}

              {report.automatedAnalysis.score >= 45 &&
                report.manualReview.classification === 'legitimate' && (
                  <div className="mt-3 rounded-lg border border-emerald-600/25 bg-emerald-50 p-2.5 text-xs text-emerald-900">
                    <strong>Automated vs. Manual Divergence:</strong> Original automated score (
                    <span className="font-mono font-semibold">
                      {report.automatedAnalysis.score}/100
                    </span>
                    ) is preserved for audit transparency while manual review overrides status to Cleared.
                  </div>
                )}
            </div>
          </section>

          {/* Action Workspace — Citizen Request Review vs Reviewer Classification */}
          <section className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 pb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1020]">
                <Scale className="h-4 w-4 text-blue-700" />
                <span>Workflow Actions</span>
              </div>

              <div className="flex items-center gap-1 rounded-xl border border-slate-900/10 bg-white p-1">
                <button
                  type="button"
                  onClick={() => onSwitchRole('citizen')}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    userRole === 'citizen'
                      ? 'bg-[#0B1020] text-white'
                      : 'text-slate-600 hover:text-[#0B1020]'
                  }`}
                >
                  Citizen Action
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchRole('reviewer')}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    userRole === 'reviewer'
                      ? 'bg-[#0B1020] text-white'
                      : 'text-slate-600 hover:text-[#0B1020]'
                  }`}
                >
                  Reviewer Adjudication
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-600/25 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {userRole === 'citizen' ? (
              <form onSubmit={handleCitizenSubmit} className="space-y-3">
                <p className="text-xs leading-relaxed text-slate-600">
                  Suspect a false positive or want a human analyst to verify this automated flag? Submit a review request with context (such as official sender domain or expected communication).
                </p>
                <div>
                  <label
                    htmlFor="citizen-review-reason"
                    className="mb-1.5 block text-xs font-medium text-slate-700"
                  >
                    Reason for Requesting Manual Review
                  </label>
                  <textarea
                    id="citizen-review-reason"
                    rows={3}
                    value={citizenReason}
                    onChange={(e) => setCitizenReason(e.target.value)}
                    className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2.5 text-sm text-[#0B1020] placeholder:text-slate-400 focus:border-blue-600"
                    placeholder="Explain why you think this message may be legitimate or needs analyst verification..."
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSwitchRole('reviewer')}
                    className="text-xs font-medium text-blue-700 underline-offset-4 hover:underline"
                  >
                    Switch to Reviewer Adjudication to classify this case
                  </button>
                  <button
                    type="submit"
                    className="whitespace-nowrap rounded-xl bg-[#0B1020] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
                  >
                    Request Manual Review
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleReviewerSubmit} className="space-y-4">
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => setSelectedClassification('legitimate')}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      selectedClassification === 'legitimate'
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                        : 'border-slate-900/10 bg-white text-slate-700 hover:border-slate-900/25'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Legitimate</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Clear false positive & move report to J.A.R.V.I.S.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedClassification('suspicious')}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      selectedClassification === 'suspicious'
                        ? 'border-rose-600 bg-rose-50 text-rose-950'
                        : 'border-slate-900/10 bg-white text-slate-700 hover:border-slate-900/25'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <ShieldAlert className="h-4 w-4 text-rose-600" />
                      <span>Suspicious</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Confirm threat & keep active in U.L.T.R.O.N.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedClassification('inconclusive')}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      selectedClassification === 'inconclusive'
                        ? 'border-amber-600 bg-amber-50 text-amber-950'
                        : 'border-slate-900/10 bg-white text-slate-700 hover:border-slate-900/25'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      <HelpCircle className="h-4 w-4 text-amber-600" />
                      <span>Inconclusive</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Insufficient evidence — keep unresolved in U.L.T.R.O.N.
                    </p>
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="reviewer-name"
                      className="mb-1.5 block text-xs font-medium text-slate-700"
                    >
                      Reviewer Name
                    </label>
                    <input
                      id="reviewer-name"
                      type="text"
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm text-[#0B1020] focus:border-blue-600"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="reviewer-reason"
                      className="mb-1.5 block text-xs font-medium text-slate-700"
                    >
                      Classification Reason & Progress Note (Required)
                    </label>
                    <textarea
                      id="reviewer-reason"
                      rows={2}
                      value={reviewerReason}
                      onChange={(e) => setReviewerReason(e.target.value)}
                      placeholder={
                        selectedClassification === 'legitimate'
                          ? 'e.g., Verified official institutional HTTPS domain (portal.northbridge-univ.edu) and semester IT notice; automated urgency rules caused a false positive.'
                          : selectedClassification === 'inconclusive'
                            ? 'e.g., Shortened URL destination and sender headers unverified; holding unresolved until reporter supplies full headers.'
                            : 'e.g., Confirmed malicious credential harvesting domain targeting banking OTPs.'
                      }
                      className="w-full rounded-xl border border-slate-900/10 bg-white px-3 py-2 text-sm text-[#0B1020] placeholder:text-slate-400 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span>Quick fill reason:</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedClassification('legitimate');
                        setReviewerReason(
                          'Verified official institutional HTTPS domain (portal.northbridge-univ.edu) and legitimate scheduled IT notice. Automated urgency/password rules triggered a false positive; clearing to J.A.R.V.I.S. while retaining original automated score.'
                        );
                      }}
                      className="font-medium text-emerald-700 underline-offset-4 hover:underline"
                    >
                      Legitimate False Positive
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedClassification('inconclusive');
                        setReviewerReason(
                          'Unable to confirm sender SPF/DKIM headers or redirect target from text snippet alone. Keeping unresolved under U.L.T.R.O.N. pending additional evidence.'
                        );
                      }}
                      className="font-medium text-amber-700 underline-offset-4 hover:underline"
                    >
                      Inconclusive Hold
                    </button>
                  </div>
                  <button
                    type="submit"
                    className="whitespace-nowrap rounded-xl bg-[#0B1020] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
                  >
                    Save Review Decision
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Audit Trail */}
          <section>
            <h3 className="mb-2.5 text-xs font-semibold text-slate-600">
              Review & Status Audit Trail ({report.auditTrail.length} entries)
            </h3>
            <div className="divide-y divide-slate-900/10 rounded-xl border border-slate-900/10 bg-[#F4F5F7]">
              {report.auditTrail.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[#0B1020]">{entry.action}</span>
                      <span aria-hidden="true" className="text-slate-400">
                        ·
                      </span>
                      <span className="text-slate-600">
                        {entry.actor} ({entry.role})
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{entry.note}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-500">
                    {formatShortDateTime(entry.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </motion.div>
    </motion.div>
  );
};
