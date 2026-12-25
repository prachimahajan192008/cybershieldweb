import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { evaluateUpiId, maskUpiId, UpiCheckResult } from '../engine/upiValidator';
import { UpiCommunityEntry } from '../types';

interface UpiSafetyViewProps {
  communityEntries: UpiCommunityEntry[];
  onAddUpiReport: (entry: UpiCommunityEntry) => void;
}

const SAMPLE_UPIS = [
  'kyc-support@okaxis',
  'merchant.demo@okicici',
  'customercare.refund@ybl',
  'rahul.sharma@oksbi',
];

export const UpiSafetyView: React.FC<UpiSafetyViewProps> = ({
  communityEntries,
  onAddUpiReport,
}) => {
  const [upiInput, setUpiInput] = useState('kyc-support@okaxis');
  const [result, setResult] = useState<UpiCheckResult>(() =>
    evaluateUpiId('kyc-support@okaxis', communityEntries)
  );
  const [reportTactic, setReportTactic] = useState('Fake Refund / Collect Request');
  const [reportSummary, setReportSummary] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');

  const handleCheck = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setResult(evaluateUpiId(upiInput, communityEntries));
    setReportSuccess('');
  };

  const handleQuickSample = (sample: string) => {
    setUpiInput(sample);
    setResult(evaluateUpiId(sample, communityEntries));
    setReportSuccess('');
  };

  const handleSubmitCommunityReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!result.formatValid || reportSummary.trim().length < 10) return;

    const newEntry: UpiCommunityEntry = {
      id: `upi-${Date.now().toString(36)}`,
      upiId: result.upiId,
      maskedUpiId: maskUpiId(result.upiId),
      tactic: reportTactic,
      verificationTier: 'user_submitted',
      reportCount: 1,
      summary: reportSummary.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onAddUpiReport(newEntry);
    setResult(evaluateUpiId(result.upiId, [newEntry, ...communityEntries]));
    setReportSummary('');
    setReportSuccess(
      'Logged as "User-submitted" (unverified). A single user report is transparently labelled and never automatically marks an ID as officially verified fraud.'
    );
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-900/10 pb-5">
        <p className="text-xs font-medium text-blue-700">
          CyberShield Module · UPI Syntax & Community Intelligence
        </p>
        <h1 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B1020] sm:text-3xl">
          UPI Safety Checker
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Validate UPI VPA syntax, inspect impersonation keywords, and cross-check masked community threat records with strict verification-tier transparency.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Check Input & Verdict */}
        <section className="space-y-5 lg:col-span-7">
          <form
            onSubmit={handleCheck}
            className="rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs"
          >
            <label htmlFor="upi-input" className="block text-sm font-semibold text-[#0B1020]">
              Enter UPI ID (VPA) to Inspect
            </label>
            <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
              <input
                id="upi-input"
                type="text"
                value={upiInput}
                onChange={(e) => setUpiInput(e.target.value)}
                placeholder="username@bankhandle"
                className="flex-1 rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3.5 py-2.5 font-mono text-sm text-[#0B1020] placeholder:text-slate-500 focus:border-blue-600 focus:bg-white"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#0B1020] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
              >
                <Search className="h-4 w-4 text-[#71DCFF]" />
                <span>Check UPI ID</span>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>Test samples:</span>
              {SAMPLE_UPIS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleQuickSample(sample)}
                  className="font-mono font-medium text-blue-700 underline-offset-4 hover:underline"
                >
                  {sample}
                </button>
              ))}
            </div>
          </form>

          {/* Inspection Breakdown */}
          <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xs">
            <div className="warp-mesh-orchid h-1.5 w-full" aria-hidden="true" />
            <div className="space-y-5 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-900/10 pb-4">
                <div>
                  <div className="font-mono text-xs text-slate-500">Evaluated VPA</div>
                  <div className="mt-1 font-mono text-lg font-semibold text-[#0B1020]">
                    {result.upiId || '—'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">Assessment Status</div>
                  <div
                    className={`mt-1 text-sm font-semibold ${
                      result.overallStatus === 'Moderator-Reviewed Warning'
                        ? 'text-rose-600'
                        : result.overallStatus === 'User-Submitted Caution' ||
                            result.overallStatus === 'Invalid Format'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {result.overallStatus}
                  </div>
                </div>
              </div>

              {/* 3 Transparent Layers */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5 text-xs">
                  <div className="text-slate-500">A. Format Validation</div>
                  <div
                    className={`mt-1 font-semibold ${
                      result.formatValid ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {result.formatValid ? 'Valid VPA Syntax' : 'Invalid VPA Syntax'}
                  </div>
                  <div className="mt-1 text-slate-600">PSP: {result.pspProvider}</div>
                </div>

                <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5 text-xs">
                  <div className="text-slate-500">B. Live Beneficiary Name</div>
                  <div className="mt-1 font-semibold text-amber-700">Unavailable (No PSP Key)</div>
                  <div className="mt-1 text-slate-600">
                    Never fabricated — verify recipient inside your UPI app.
                  </div>
                </div>

                <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5 text-xs">
                  <div className="text-slate-500">C. Community Intelligence</div>
                  <div className="mt-1 font-mono font-semibold tabular-nums text-[#0B1020]">
                    {result.communityMatches.length} matched record
                    {result.communityMatches.length === 1 ? '' : 's'}
                  </div>
                  <div className="mt-1 text-slate-600">Governance-tiered directory</div>
                </div>
              </div>

              {/* Risk Flags */}
              {result.riskFlags.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#0B1020]">
                    Heuristic Warning Signs
                  </div>
                  {result.riskFlags.map((flag) => (
                    <div
                      key={flag}
                      className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-50 p-3 text-xs text-amber-950"
                    >
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <span>{flag}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-600/25 bg-emerald-50 p-3 text-xs text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>No suspicious impersonation keywords detected in username syntax.</span>
                </div>
              )}

              {/* Community Matches */}
              {result.communityMatches.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#0B1020]">
                    Matched Community Records
                  </div>
                  {result.communityMatches.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#0B1020]">
                          {m.maskedUpiId} · {m.tactic}
                        </span>
                        <span
                          className={
                            m.verificationTier === 'officially_verified'
                              ? 'font-semibold text-rose-600'
                              : m.verificationTier === 'moderator_reviewed'
                                ? 'font-semibold text-amber-700'
                                : 'font-semibold text-blue-700'
                          }
                        >
                          {m.verificationTier === 'officially_verified'
                            ? 'Officially Verified'
                            : m.verificationTier === 'moderator_reviewed'
                              ? 'Moderator-Reviewed'
                              : 'User-Submitted (Unverified)'}
                        </span>
                      </div>
                      <p className="mt-1.5 text-slate-600">{m.summary}</p>
                      <div className="mt-1.5 font-mono text-[11px] tabular-nums text-slate-500">
                        Reports: {m.reportCount} · Updated {m.updatedAt}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-start gap-2 border-t border-slate-900/10 pt-4 text-xs text-slate-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>{result.disclaimer}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Report Suspicious UPI & Masked Directory */}
        <section className="space-y-5 lg:col-span-5">
          <form
            onSubmit={handleSubmitCommunityReport}
            className="space-y-3.5 rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-600" />
              <h2 className="text-sm font-semibold text-[#0B1020]">
                Flag Suspicious UPI ID for Moderation
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              New community submissions are masked and strictly marked <strong>User-Submitted</strong> until reviewed by an analyst.
            </p>

            <div>
              <label htmlFor="upi-tactic" className="mb-1 block text-xs font-medium text-slate-700">
                Observed Tactic
              </label>
              <select
                id="upi-tactic"
                value={reportTactic}
                onChange={(e) => setReportTactic(e.target.value)}
                className="w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] px-3 py-2 text-xs text-[#0B1020] focus:border-blue-600 focus:bg-white"
              >
                <option value="Fake Refund / Collect Request">Fake Refund / Collect Request</option>
                <option value="Fake Customer Care Helpline">Fake Customer Care Helpline</option>
                <option value="Lottery / Cashback Advance Fee">
                  Lottery / Cashback Advance Fee
                </option>
                <option value="Marketplace QR Payment Trap">Marketplace QR Payment Trap</option>
              </select>
            </div>

            <div>
              <label htmlFor="upi-summary" className="mb-1 block text-xs font-medium text-slate-700">
                Incident Summary for {result.formatValid ? result.upiId : 'valid UPI ID'}
              </label>
              <textarea
                id="upi-summary"
                rows={3}
                value={reportSummary}
                onChange={(e) => setReportSummary(e.target.value)}
                placeholder="Describe how this UPI ID was used (min 10 chars)..."
                className="w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-2.5 text-xs text-[#0B1020] placeholder:text-slate-500 focus:border-blue-600 focus:bg-white"
              />
            </div>

            {reportSuccess && (
              <div className="rounded-xl border border-emerald-600/25 bg-emerald-50 p-2.5 text-xs text-emerald-900">
                {reportSuccess}
              </div>
            )}

            <button
              type="submit"
              disabled={!result.formatValid || reportSummary.trim().length < 10}
              className="w-full rounded-xl bg-[#0B1020] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Submit Masked UPI Entry
            </button>
          </form>

          {/* Masked Community Directory */}
          <div className="rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-[#0B1020]">
              Masked Community Intelligence ({communityEntries.length})
            </h2>
            <div className="mt-3 divide-y divide-slate-900/10">
              {communityEntries.map((entry) => (
                <div key={entry.id} className="py-3 text-xs first:pt-1 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#0B1020]">
                      {entry.maskedUpiId}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-500">
                      {entry.reportCount} report{entry.reportCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="mt-0.5 text-slate-600">
                    {entry.tactic} ·{' '}
                    <span className="font-medium text-slate-800">
                      {entry.verificationTier.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
