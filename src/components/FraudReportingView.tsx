import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckSquare,
  PhoneCall,
  Plus,
  Search,
  Square,
} from 'lucide-react';
import { formatShortDateTime } from '../data/i18n';
import { analyzeContentWithRules } from '../engine/scamRules';
import {
  AutomatedScanResult,
  ContentType,
  FraudCategory,
  FraudReport,
  UserRole,
} from '../types';

interface FraudReportingViewProps {
  reports: FraudReport[];
  userRole: UserRole;
  prefillScan: AutomatedScanResult | null;
  prefillRequestReview: boolean;
  onClearPrefill: () => void;
  onCreateReport: (input: {
    title: string;
    category: FraudCategory;
    contentType: ContentType;
    content: string;
    suspectedTarget: string;
    incidentDate: string;
    financialLoss: number;
    reporterNote: string;
    requestFalsePositiveReview: boolean;
    reviewRequestReason: string;
    existingScan: AutomatedScanResult | null;
  }) => void;
  onSelectReport: (report: FraudReport) => void;
}

const FRAUD_CATEGORIES: FraudCategory[] = [
  'Phishing',
  'UPI Fraud',
  'Banking Scam',
  'Fake Customer Care',
  'Social Media Fraud',
  'Investment Scam',
  'Online Shopping Fraud',
  'Identity Impersonation',
  'Other',
];

const EVIDENCE_CHECKLIST_ITEMS = [
  'Screenshot of full message/SMS including sender header or phone number',
  'Transaction UTR / Reference ID if money was debited',
  'Defanged copy of suspicious URL or UPI ID (do not click links)',
  'Date and approximate timestamp of the incident',
];

type FilterBucket = 'all' | 'review_requested' | 'suspicious' | 'inconclusive' | 'cleared';

export const FraudReportingView: React.FC<FraudReportingViewProps> = ({
  reports,
  userRole,
  prefillScan,
  prefillRequestReview,
  onClearPrefill,
  onCreateReport,
  onSelectReport,
}) => {
  const [showForm, setShowForm] = useState(Boolean(prefillScan));
  const [title, setTitle] = useState(
    prefillScan ? `${prefillScan.inferredCategory} Incident (${prefillScan.verdict})` : ''
  );
  const [category, setCategory] = useState<FraudCategory>(
    prefillScan?.inferredCategory ?? 'Phishing'
  );
  const [contentType, setContentType] = useState<ContentType>(
    prefillScan?.contentType ?? 'sms'
  );
  const [content, setContent] = useState(prefillScan?.content ?? '');
  const [suspectedTarget, setSuspectedTarget] = useState('');
  const [incidentDate, setIncidentDate] = useState('2026-12-08');
  const [financialLoss, setFinancialLoss] = useState('0');
  const [reporterNote, setReporterNote] = useState('');
  const [requestReview, setRequestReview] = useState(prefillRequestReview);
  const [reviewRequestReason, setReviewRequestReason] = useState(
    prefillRequestReview
      ? 'Requesting manual analyst verification — automated rules may have triggered a false positive.'
      : ''
  );
  const [checkedEvidence, setCheckedEvidence] = useState<boolean[]>([true, false, true, true]);
  const [formError, setFormError] = useState('');

  const [filterBucket, setFilterBucket] = useState<FilterBucket>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Sync if user escalates a new scan while already on/switching to this tab
  React.useEffect(() => {
    if (prefillScan) {
      setShowForm(true);
      setTitle(
        `${prefillScan.inferredCategory} Report (${prefillScan.verdict} · ${prefillScan.score}/100)`
      );
      setCategory(prefillScan.inferredCategory);
      setContentType(prefillScan.contentType);
      setContent(prefillScan.content);
      setRequestReview(prefillRequestReview);
      setReviewRequestReason(
        prefillRequestReview
          ? 'The automated rule engine flagged this message, but I suspect it may be a legitimate communication. Requesting manual review.'
          : ''
      );
    }
  }, [prefillScan, prefillRequestReview]);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (filterBucket === 'review_requested') {
        if (!r.manualReview.reviewRequested || r.manualReview.classification !== 'pending') {
          return false;
        }
      } else if (filterBucket === 'suspicious') {
        if (r.manualReview.classification !== 'suspicious') return false;
      } else if (filterBucket === 'inconclusive') {
        if (r.manualReview.classification !== 'inconclusive') return false;
      } else if (filterBucket === 'cleared') {
        if (r.manualReview.classification !== 'legitimate') return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.referenceId.toLowerCase().includes(q) ||
          r.title.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.content.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [reports, filterBucket, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 5) {
      setFormError('Please provide a short incident title (at least 5 characters).');
      return;
    }
    if (content.trim().length < 10) {
      setFormError(
        'Please paste the message, URL, or incident content (at least 10 characters).'
      );
      return;
    }
    if (requestReview && reviewRequestReason.trim().length < 10) {
      setFormError('Please include a brief reason for your manual review request.');
      return;
    }

    setFormError('');
    const scanToAttach =
      prefillScan && prefillScan.content.trim() === content.trim()
        ? prefillScan
        : analyzeContentWithRules(content.trim(), contentType);

    onCreateReport({
      title: title.trim(),
      category,
      contentType,
      content: content.trim(),
      suspectedTarget: suspectedTarget.trim(),
      incidentDate,
      financialLoss: Math.max(0, Number(financialLoss) || 0),
      reporterNote: reporterNote.trim(),
      requestFalsePositiveReview: requestReview,
      reviewRequestReason: reviewRequestReason.trim(),
      existingScan: scanToAttach,
    });

    setTitle('');
    setContent('');
    setSuspectedTarget('');
    setFinancialLoss('0');
    setReporterNote('');
    setRequestReview(false);
    setReviewRequestReason('');
    setShowForm(false);
    onClearPrefill();
  };

  const toggleEvidence = (idx: number) => {
    setCheckedEvidence((prev) => prev.map((val, i) => (i === idx ? !val : val)));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-900/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-blue-700">
            Phase 1 & 2 · Incident Tracking & Manual Review Queue
          </p>
          <h1 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B1020] sm:text-3xl">
            Cyber Fraud Reporting & Status Tracking
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
            Submit suspicious incidents, request human review for suspected false positives, and track both automated scores and authoritative reviewer classifications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-2 self-start whitespace-nowrap rounded-xl bg-[#0B1020] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800 sm:self-auto"
        >
          <Plus className="h-4 w-4 text-[#71DCFF]" />
          <span>{showForm ? 'Hide Report Form' : 'Submit Fraud Report'}</span>
        </button>
      </div>

      {/* Emergency 1930 Official Helpline Notice */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-50 px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div className="text-xs leading-relaxed text-amber-950">
            <strong className="font-semibold text-amber-900">
              Immediate Financial Fraud Response:
            </strong>{' '}
            CyberShield is an independent safety & simulation platform. For live financial loss in India, call <strong className="font-mono">1930</strong> immediately or file officially at{' '}
            <span className="font-mono underline">cybercrime.gov.in</span>.
          </div>
        </div>
      </div>

      {/* Report Submission Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-900/10 bg-white p-6 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 pb-3">
            <div>
              <h2 className="text-base font-semibold text-[#0B1020]">
                New Cyber Fraud Incident Report
              </h2>
              <p className="text-xs text-slate-600">
                Every submission preserves its original automated JavaScript rule evaluation separately from human review.
              </p>
            </div>
            {prefillScan && (
              <span className="font-mono text-xs font-medium text-blue-700">
                Attached Scan: {prefillScan.id} ({prefillScan.score}/100 · {prefillScan.verdict})
              </span>
            )}
          </div>

          {formError && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-600/25 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="report-title"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Incident Title
              </label>
              <input
                id="report-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Suspicious KYC alert or disputed IT email"
                className="w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3 py-2 text-sm text-[#0B1020] placeholder:text-slate-500 focus:border-blue-600 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="report-category"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Fraud Category
                </label>
                <select
                  id="report-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FraudCategory)}
                  className="w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3 py-2 text-sm text-[#0B1020] focus:border-blue-600 focus:bg-white"
                >
                  {FRAUD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="report-channel"
                  className="mb-1.5 block text-xs font-medium text-slate-700"
                >
                  Channel
                </label>
                <select
                  id="report-channel"
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as ContentType)}
                  className="w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3 py-2 text-sm text-[#0B1020] focus:border-blue-600 focus:bg-white"
                >
                  <option value="sms">SMS</option>
                  <option value="email">Email</option>
                  <option value="url">URL</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="social">Social DM</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="report-content"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Flagged Message, Email Text, or Suspicious URL
            </label>
            <textarea
              id="report-content"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste the exact suspicious message or URL (never include your own OTP, PIN, or password)..."
              className="w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3 text-sm text-[#0B1020] placeholder:text-slate-500 focus:border-blue-600 focus:bg-white"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="report-target"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Suspected Domain / UPI / Sender
              </label>
              <input
                id="report-target"
                type="text"
                value={suspectedTarget}
                onChange={(e) => setSuspectedTarget(e.target.value)}
                placeholder="e.g., kyc-support@okaxis or portal.northbridge-univ.edu"
                className="w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3 py-2 text-sm text-[#0B1020] placeholder:text-slate-500 focus:border-blue-600 focus:bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="report-date"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Incident Date
              </label>
              <input
                id="report-date"
                type="date"
                value={incidentDate}
                onChange={(e) => setIncidentDate(e.target.value)}
                className="w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3 py-2 font-mono text-sm text-[#0B1020] focus:border-blue-600 focus:bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="report-loss"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Estimated Financial Loss (INR)
              </label>
              <input
                id="report-loss"
                type="number"
                min={0}
                value={financialLoss}
                onChange={(e) => setFinancialLoss(e.target.value)}
                className="w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3 py-2 font-mono text-sm tabular-nums text-[#0B1020] focus:border-blue-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Evidence Preservation Checklist */}
          <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-4">
            <div className="text-xs font-semibold text-[#0B1020]">
              Evidence Preservation Checklist (Recommended before blocking sender)
            </div>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {EVIDENCE_CHECKLIST_ITEMS.map((item, idx) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleEvidence(idx)}
                  className="flex items-start gap-2 text-left text-xs text-slate-700 hover:text-[#0B1020]"
                >
                  {checkedEvidence[idx] ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                  )}
                  <span>{item}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Phase 2 False-Positive Review Request Toggle */}
          <div className="rounded-xl border border-blue-600/25 bg-blue-50 p-4">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs text-blue-950">
              <input
                type="checkbox"
                checked={requestReview}
                onChange={(e) => setRequestReview(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-blue-600"
              />
              <span>
                <strong>Request Manual Review (Suspected False Positive)</strong> — Flag this submission for priority human analyst classification in J.A.R.V.I.S. vs U.L.T.R.O.N.
              </span>
            </label>

            {requestReview && (
              <div className="mt-3">
                <label
                  htmlFor="fp-reason"
                  className="mb-1 block text-xs font-medium text-blue-900"
                >
                  Why do you think this automated flag needs manual review?
                </label>
                <textarea
                  id="fp-reason"
                  rows={2}
                  value={reviewRequestReason}
                  onChange={(e) => setReviewRequestReason(e.target.value)}
                  className="w-full rounded-xl border border-blue-600/25 bg-white px-3 py-2 text-xs text-[#0B1020] focus:border-blue-600"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                onClearPrefill();
              }}
              className="rounded-xl border border-slate-900/15 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0B1020]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#0B1020] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800"
            >
              Submit Report
            </button>
          </div>
        </form>
      )}

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-900/10 bg-white p-1 shadow-xs">
          {(
            [
              { id: 'all', label: `All (${reports.length})` },
              {
                id: 'review_requested',
                label: `Review Requested (${
                  reports.filter(
                    (r) =>
                      r.manualReview.reviewRequested &&
                      r.manualReview.classification === 'pending'
                  ).length
                })`,
              },
              {
                id: 'suspicious',
                label: `Confirmed Suspicious (${
                  reports.filter((r) => r.manualReview.classification === 'suspicious').length
                })`,
              },
              {
                id: 'inconclusive',
                label: `Inconclusive (${
                  reports.filter((r) => r.manualReview.classification === 'inconclusive').length
                })`,
              },
              {
                id: 'cleared',
                label: `Cleared · J.A.R.V.I.S. (${
                  reports.filter((r) => r.manualReview.classification === 'legitimate').length
                })`,
              },
            ] as { id: FilterBucket; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterBucket(tab.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filterBucket === tab.id
                  ? 'bg-[#0B1020] text-white'
                  : 'text-slate-600 hover:text-[#0B1020]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ID, title, or text..."
            className="w-full rounded-xl border border-slate-900/10 bg-white py-2 pl-9 pr-3 text-xs text-[#0B1020] shadow-xs placeholder:text-slate-400 focus:border-blue-600"
          />
        </div>
      </div>

      {/* Fraud Report Dashboard Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-900/10 bg-[#F4F5F7] text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Reference & Incident</th>
                <th className="px-4 py-3 font-medium">Automated Check (Original)</th>
                <th className="px-4 py-3 font-medium">Manual Review Verdict</th>
                <th className="px-4 py-3 font-medium">Defence Panel</th>
                <th className="px-4 py-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10">
              {filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    No fraud reports match the current filter.
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => {
                  const isCleared = report.manualReview.classification === 'legitimate';
                  return (
                    <tr key={report.id} className="transition-colors hover:bg-slate-50">
                      <td className="max-w-xs px-4 py-3.5">
                        <div className="font-mono text-[11px] font-medium text-blue-700">
                          {report.referenceId} · {report.category}
                        </div>
                        <div className="mt-0.5 font-semibold text-[#0B1020]">{report.title}</div>
                        <div className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
                          Updated {formatShortDateTime(report.updatedAt)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-semibold tabular-nums text-amber-700">
                          {report.automatedAnalysis.score}/100 · {report.automatedAnalysis.verdict}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {report.automatedAnalysis.triggeredRules.length} JS rules triggered
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div
                          className={`font-semibold ${
                            isCleared
                              ? 'text-emerald-700'
                              : report.manualReview.classification === 'suspicious'
                                ? 'text-rose-600'
                                : report.manualReview.classification === 'inconclusive'
                                  ? 'text-amber-700'
                                  : 'text-blue-700'
                          }`}
                        >
                          {report.status}
                        </div>
                        <div className="mt-0.5 max-w-xs truncate text-[11px] text-slate-600">
                          {report.manualReview.reason ||
                            report.manualReview.reviewRequestReason ||
                            'No manual decision recorded yet'}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`font-mono text-xs font-semibold ${
                            isCleared ? 'text-emerald-700' : 'text-rose-600'
                          }`}
                        >
                          {isCleared ? 'J.A.R.V.I.S.' : 'U.L.T.R.O.N.'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => onSelectReport(report)}
                          className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-slate-900/15 bg-white px-3 py-1.5 font-medium text-[#0B1020] transition-colors hover:border-[#0B1020] hover:bg-[#0B1020] hover:text-white"
                        >
                          <span>
                            {userRole === 'reviewer' ? 'Adjudicate' : 'Open / Review'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
