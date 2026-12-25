import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileWarning,
  Globe,
  Loader2,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CHECKER_PRESETS } from '../data/seedData';
import { formatShortDateTime } from '../data/i18n';
import {
  analyzeContentWithRules,
  defangUrls,
  extractPrimaryUrl,
  TRANSPARENT_JS_RULES,
} from '../engine/scamRules';
import {
  AiSecondOpinion,
  AutomatedScanResult,
  AutomatedVerdict,
  ContentType,
  LiveUrlVerification,
} from '../types';

interface SuspiciousCheckerViewProps {
  scanHistory: AutomatedScanResult[];
  initialSample?: { content: string; contentType: ContentType } | null;
  onRecordScan: (result: AutomatedScanResult) => void;
  onEscalateToReport: (scan: AutomatedScanResult, requestFalsePositiveReview: boolean) => void;
}

const CONTENT_TYPES: { id: ContentType; label: string }[] = [
  { id: 'url', label: 'Website / URL' },
  { id: 'sms', label: 'SMS' },
  { id: 'email', label: 'Email' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'social', label: 'Social DM' },
];

export const SuspiciousCheckerView: React.FC<SuspiciousCheckerViewProps> = ({
  scanHistory,
  initialSample,
  onRecordScan,
  onEscalateToReport,
}) => {
  const [contentType, setContentType] = useState<ContentType>(
    initialSample?.contentType ?? CHECKER_PRESETS[0].contentType
  );
  const [inputText, setInputText] = useState(
    initialSample?.content ?? CHECKER_PRESETS[0].content
  );
  const [activeResult, setActiveResult] = useState<AutomatedScanResult>(() =>
    analyzeContentWithRules(
      initialSample?.content ?? CHECKER_PRESETS[0].content,
      initialSample?.contentType ?? CHECKER_PRESETS[0].contentType
    )
  );
  const [showRuleCatalog, setShowRuleCatalog] = useState(false);

  // Live Server-Side Website DNS & HTTPS Verification
  const [liveVerifyLoading, setLiveVerifyLoading] = useState(false);
  const [liveVerification, setLiveVerification] = useState<LiveUrlVerification | null>(null);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiOpinion, setAiOpinion] = useState<AiSecondOpinion | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const runLiveUrlCheck = useCallback(async (text: string, type: ContentType) => {
    const extracted = extractPrimaryUrl(text, type);
    if (!extracted) {
      setLiveVerification(null);
      setLiveVerifyLoading(false);
      return;
    }

    setLiveVerifyLoading(true);
    setLiveVerification(null);
    try {
      const res = await fetch('/api/verify-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: extracted.normalizedUrl }),
      });
      if (res.ok) {
        const data = (await res.json()) as LiveUrlVerification;
        setLiveVerification(data);
      }
    } catch {
      // Keep client-side transparent rules active if network check fails
    } finally {
      setLiveVerifyLoading(false);
    }
  }, []);

  useEffect(() => {
    runLiveUrlCheck(activeResult.content, activeResult.contentType);
  }, [activeResult.id, activeResult.content, activeResult.contentType, runLiveUrlCheck]);

  useEffect(() => {
    if (initialSample) {
      setContentType(initialSample.contentType);
      setInputText(initialSample.content);
      setActiveResult(analyzeContentWithRules(initialSample.content, initialSample.contentType));
    }
  }, [initialSample]);

  // Combine deterministic JS rule score with live DNS/HTTPS verification signals
  const effectiveResult = useMemo<AutomatedScanResult>(() => {
    if (!liveVerification) return activeResult;

    const nextRules = [...activeResult.triggeredRules];
    let score = activeResult.score;

    if (liveVerification.status === 'nonexistent_domain') {
      const alreadyHas = nextRules.some((r) => r.id === 'LIVE_DNS_NXDOMAIN');
      if (!alreadyHas) {
        nextRules.unshift({
          id: 'LIVE_DNS_NXDOMAIN',
          name: 'Live Verification Failed: Domain Does Not Exist (NXDOMAIN)',
          category: 'Link & Domain',
          weight: 55,
          severity: 'high',
          matchedTerms: [liveVerification.hostname],
          explanation: liveVerification.summary,
          falsePositiveCaveat:
            'Only a mistyped domain spelling or newly retired domain would also return NXDOMAIN—never trust a nonexistent domain.',
        });
      }
      score = Math.min(100, Math.max(score + 55, 78));
    } else if (liveVerification.status === 'unreachable_or_tls_error') {
      const alreadyHas = nextRules.some((r) => r.id === 'LIVE_HTTPS_FAILED');
      if (!alreadyHas) {
        nextRules.unshift({
          id: 'LIVE_HTTPS_FAILED',
          name: 'Live HTTPS / TLS Verification Failed',
          category: 'Link & Domain',
          weight: 30,
          severity: 'high',
          matchedTerms: [liveVerification.hostname],
          explanation: liveVerification.summary,
          falsePositiveCaveat:
            'Some regional servers block automated probes or experience temporary downtime; verify independently before entering credentials.',
        });
      }
      score = Math.min(100, score + 30);
    } else if (
      (liveVerification.status === 'verified_official' ||
        liveVerification.status === 'verified_reachable') &&
      activeResult.domainInfo?.isStandaloneUrl &&
      activeResult.domainInfo.protocol !== 'http'
    ) {
      score = 0;
    }

    let verdict: AutomatedVerdict = 'Safe';
    if (score >= 70) verdict = 'High Risk';
    else if (score >= 45) verdict = 'Suspicious';
    else if (score >= 20) verdict = 'Low Risk';

    const summary =
      liveVerification.status === 'nonexistent_domain'
        ? `Fake / Unregistered Website Detected: "${liveVerification.hostname}" does not exist in live DNS (${score}/100 · ${verdict}).`
        : liveVerification.status === 'verified_official' && score === 0
          ? `100% Verified Official Government Website (${liveVerification.rootDomain}) — Safe (0/100 risk).`
          : liveVerification.status === 'verified_reachable' && score === 0
            ? `Verified Official Website (${liveVerification.rootDomain}) — Safe (0/100 risk).`
            : activeResult.summary;

    const recommendedAction =
      liveVerification.status === 'nonexistent_domain'
        ? 'Do NOT trust this link. The domain does not exist on the live internet—it is likely a fake, spoofed, or already taken-down scam website.'
        : score === 0 &&
            (liveVerification.status === 'verified_official' ||
              liveVerification.status === 'verified_reachable')
          ? 'Verified official website. You can safely proceed—always confirm HTTPS is active in your browser address bar.'
          : activeResult.recommendedAction;

    return {
      ...activeResult,
      score,
      verdict,
      triggeredRules: nextRules,
      summary,
      recommendedAction,
    };
  }, [activeResult, liveVerification]);

  const handleAnalyze = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;
    const result = analyzeContentWithRules(inputText, contentType);
    setActiveResult(result);
    setAiOpinion(null);
    setAiError(null);
    onRecordScan(result);
  };

  const handleLoadPreset = (preset: (typeof CHECKER_PRESETS)[number]) => {
    setContentType(preset.contentType);
    setInputText(preset.content);
    const result = analyzeContentWithRules(preset.content, preset.contentType);
    setActiveResult(result);
    setAiOpinion(null);
    setAiError(null);
    onRecordScan(result);
  };

  const handleRequestAiOpinion = async () => {
    if (!effectiveResult) return;
    setAiLoading(true);
    setAiError(null);
    setAiOpinion(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: effectiveResult.content,
          contentType: effectiveResult.contentType,
          automatedScore: effectiveResult.score,
          triggeredRuleIds: effectiveResult.triggeredRules.map((r) => r.id),
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        setAiError(payload.error || 'AI contextual analysis is currently unavailable.');
        return;
      }
      setAiOpinion(payload);
    } catch {
      setAiError('Could not reach the analysis service. Transparent JS rules remain active above.');
    } finally {
      setAiLoading(false);
    }
  };

  const scoreTone =
    effectiveResult.score >= 70
      ? 'text-rose-600'
      : effectiveResult.score >= 45
        ? 'text-amber-600'
        : effectiveResult.score >= 20
          ? 'text-blue-600'
          : 'text-emerald-600';

  const barTone =
    effectiveResult.score >= 70
      ? 'bg-rose-600'
      : effectiveResult.score >= 45
        ? 'bg-amber-500'
        : effectiveResult.score >= 20
          ? 'bg-blue-600'
          : 'bg-emerald-600';

  const safetyPct = Math.max(0, 100 - effectiveResult.score);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-900/10 pb-5">
        <p className="text-xs font-medium text-blue-700">
          Phase 1 & 2 · Transparent Rule Engine + Live Website Verification
        </p>
        <h1 className="mt-1 font-display text-2xl font-medium tracking-tight text-[#0B1020] sm:text-3xl">
          Suspicious Content & Website Checker
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Verify government portals, banking URLs, emails, SMS, and WhatsApp messages using transparent predefined JavaScript rules combined with live DNS & HTTPS domain verification.
        </p>
      </div>

      {/* Main 2-Column Split */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Content Input & Presets */}
        <section className="space-y-5 lg:col-span-5">
          <form
            onSubmit={handleAnalyze}
            className="rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="checker-input" className="text-sm font-semibold text-[#0B1020]">
                Website URL or Message to Verify
              </label>
              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-1">
                {CONTENT_TYPES.map((ct) => (
                  <button
                    key={ct.id}
                    type="button"
                    onClick={() => setContentType(ct.id)}
                    className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      contentType === ct.id
                        ? 'bg-[#0B1020] text-white'
                        : 'text-slate-600 hover:text-[#0B1020]'
                    }`}
                  >
                    {ct.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              id="checker-input"
              rows={5}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste a website URL (e.g. incometax.gov.in or sbi-kyc-update.com), SMS, email, or WhatsApp message..."
              className="w-full rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3.5 text-sm leading-relaxed text-[#0B1020] placeholder:text-slate-500 focus:border-blue-600 focus:bg-white"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {inputText.trim().length} chars · {TRANSPARENT_JS_RULES.length} JS rules + Live DNS
              </span>
              <button
                type="submit"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-[#0B1020] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-slate-800"
              >
                <Search className="h-4 w-4 text-[#71DCFF]" />
                <span>Verify & Analyze</span>
              </button>
            </div>
          </form>

          {/* Sample Presets */}
          <div className="rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-[#0B1020]">
              Test Presets (Gov, Fake & Phishing)
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Compare a verified official government website against spoofed fake sites and false-positive alerts.
            </p>

            <div className="mt-3 divide-y divide-slate-900/10">
              {CHECKER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleLoadPreset(preset)}
                  className="block w-full py-3 text-left transition-colors first:pt-1 last:pb-0 hover:text-blue-700"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0B1020]">{preset.label}</span>
                    <span className="shrink-0 font-mono text-[11px] font-medium text-blue-700">
                      {preset.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{preset.hint}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Explained Risk Indicators, Live Website Verification & Escalation */}
        <section className="space-y-5 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xs">
            <div className="warp-mesh-sapphire h-1.5 w-full" aria-hidden="true" />
            <div className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-900/10 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-medium text-blue-700">
                      {effectiveResult.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="uppercase">{effectiveResult.contentType}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {effectiveResult.score === 0 &&
                      effectiveResult.domainInfo?.authority === 'official_government'
                        ? 'Official Government Portal'
                        : effectiveResult.score === 0 &&
                            effectiveResult.domainInfo?.authority === 'verified_trusted'
                          ? 'Verified Official Website'
                          : `Category: ${effectiveResult.inferredCategory}`}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-baseline gap-3">
                    <span className={`font-mono text-3xl font-semibold tabular-nums ${scoreTone}`}>
                      {effectiveResult.score}/100 Risk
                    </span>
                    <span className={`text-lg font-semibold ${scoreTone}`}>
                      {effectiveResult.verdict}
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      · Safety Score: {safetyPct}%
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onEscalateToReport(effectiveResult, false)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-rose-600/25 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-800 transition-colors hover:bg-rose-100"
                  >
                    <FileWarning className="h-3.5 w-3.5 text-rose-600" />
                    <span>Report as Fraud</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onEscalateToReport(effectiveResult, true)}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-blue-600/25 bg-blue-50 px-3.5 py-2 text-xs font-medium text-blue-800 transition-colors hover:bg-blue-100"
                  >
                    <Scale className="h-3.5 w-3.5 text-blue-700" />
                    <span>Request Manual Review</span>
                  </button>
                </div>
              </div>

              {/* Live Website Verification Card (appears whenever a URL or domain is detected) */}
              {(effectiveResult.domainInfo || liveVerifyLoading) && (
                <div
                  className={`mt-4 rounded-xl border p-4 text-xs ${
                    liveVerification?.status === 'nonexistent_domain' ||
                    effectiveResult.domainInfo?.authority === 'spoofed_impersonation'
                      ? 'border-rose-600/25 bg-rose-50 text-rose-950'
                      : liveVerification?.status === 'verified_official' ||
                          effectiveResult.domainInfo?.authority === 'official_government' ||
                          liveVerification?.status === 'verified_reachable' ||
                          effectiveResult.domainInfo?.authority === 'verified_trusted'
                        ? 'border-emerald-600/25 bg-emerald-50 text-emerald-950'
                        : 'border-amber-600/25 bg-amber-50 text-amber-950'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-semibold">
                      {liveVerifyLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                      ) : liveVerification?.status === 'nonexistent_domain' ||
                        effectiveResult.domainInfo?.authority === 'spoofed_impersonation' ? (
                        <ShieldAlert className="h-4 w-4 text-rose-600" />
                      ) : liveVerification?.status === 'verified_official' ||
                        effectiveResult.domainInfo?.authority === 'official_government' ||
                        liveVerification?.status === 'verified_reachable' ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Globe className="h-4 w-4 text-amber-700" />
                      )}
                      <span>
                        {liveVerifyLoading
                          ? 'Running Live DNS & HTTPS Website Verification...'
                          : effectiveResult.domainInfo?.authorityLabel ??
                            'Live Website Verification'}
                      </span>
                    </div>
                    {effectiveResult.domainInfo && (
                      <span className="font-mono text-[11px] opacity-80">
                        Root: {effectiveResult.domainInfo.rootDomain}
                      </span>
                    )}
                  </div>

                  {liveVerification && (
                    <>
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                        <div className="rounded-lg border border-slate-900/10 bg-white/90 px-2.5 py-1.5 text-[#0B1020]">
                          <div className="text-[10px] text-slate-500">Live DNS Record</div>
                          <div className="mt-0.5 font-mono font-semibold">
                            {liveVerification.dnsExists
                              ? 'Active DNS Found'
                              : 'NXDOMAIN (Fake / Missing)'}
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-900/10 bg-white/90 px-2.5 py-1.5 text-[#0B1020]">
                          <div className="text-[10px] text-slate-500">HTTPS / TLS Check</div>
                          <div className="mt-0.5 font-mono font-semibold">
                            {liveVerification.httpsReachable
                              ? `Valid HTTPS (HTTP ${liveVerification.httpStatus})`
                              : liveVerification.isOfficialGov && liveVerification.dnsExists
                                ? 'Gov Registry Active'
                                : 'Failed / Unreachable'}
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-900/10 bg-white/90 px-2.5 py-1.5 text-[#0B1020]">
                          <div className="text-[10px] text-slate-500">Registry Authority</div>
                          <div className="mt-0.5 font-mono font-semibold">
                            {liveVerification.isOfficialGov
                              ? 'Official Government'
                              : liveVerification.isVerifiedTrusted
                                ? 'Verified Official'
                                : 'Unverified / External'}
                          </div>
                        </div>
                      </div>
                      <p className="mt-2.5 leading-relaxed opacity-90">
                        {liveVerification.summary}
                      </p>
                    </>
                  )}
                </div>
              )}

              {/* Progress Bar */}
              <div className="mt-4">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barTone}`}
                    style={{ width: `${Math.max(4, effectiveResult.score)}%` }}
                  />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#0B1020]">
                  {effectiveResult.summary}
                </p>
              </div>

              {/* False Positive Limitation Notice */}
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <div className="font-semibold text-amber-900">
                      Verification Transparency & Automated Scope
                    </div>
                    <p className="mt-1 text-amber-900/90">
                      {effectiveResult.falsePositiveRiskNote}
                    </p>
                  </div>
                </div>
              </div>

              {/* Defanged Preview */}
              <div className="mt-4">
                <div className="mb-1.5 text-xs font-medium text-slate-600">
                  Safe Defanged Preview (Links Disabled)
                </div>
                <div className="rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-3 font-mono text-xs leading-relaxed text-slate-800">
                  {defangUrls(effectiveResult.content)}
                </div>
              </div>

              {/* Triggered Rules Breakdown */}
              <div className="mt-5">
                <h3 className="text-sm font-semibold text-[#0B1020]">
                  Explained Risk Indicators ({effectiveResult.triggeredRules.length})
                </h3>

                {effectiveResult.triggeredRules.length === 0 ? (
                  <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-emerald-600/25 bg-emerald-50 p-4 text-xs text-emerald-900">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      Zero risk indicators triggered.{' '}
                      {effectiveResult.domainInfo?.authority === 'official_government'
                        ? 'Verified as an official government domain.'
                        : effectiveResult.domainInfo?.authority === 'verified_trusted'
                          ? 'Verified as an official trusted platform.'
                          : 'Still confirm unexpected messages independently before sharing OTPs or PINs.'}
                    </span>
                  </div>
                ) : (
                  <div className="mt-3 divide-y divide-slate-900/10 rounded-xl border border-slate-900/10 bg-[#F4F5F7]">
                    {effectiveResult.triggeredRules.map((rule) => (
                      <div key={rule.id} className="p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-[#0B1020]">{rule.name}</span>
                            <span aria-hidden="true" className="text-slate-400">
                              ·
                            </span>
                            <span className="font-mono text-[11px] text-slate-500">{rule.id}</span>
                            <span aria-hidden="true" className="text-slate-400">
                              ·
                            </span>
                            <span className="text-slate-600">{rule.category}</span>
                          </div>
                          <span className="font-mono text-xs font-semibold tabular-nums text-amber-700">
                            +{rule.weight} pts
                          </span>
                        </div>

                        <div className="mt-2 font-mono text-xs text-blue-700">
                          Matched signals: {rule.matchedTerms.join(' · ')}
                        </div>

                        <p className="mt-2 text-xs leading-relaxed text-slate-700">
                          {rule.explanation}
                        </p>

                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          <span className="font-semibold text-amber-800">
                            When this rule can false-positive:
                          </span>{' '}
                          {rule.falsePositiveCaveat}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recommended Next Action */}
              <div className="mt-5 border-t border-slate-900/10 pt-4">
                <div className="text-xs font-medium text-slate-500">Recommended Next Step</div>
                <p className="mt-1 text-sm leading-relaxed text-[#0B1020]">
                  {effectiveResult.recommendedAction}
                </p>
              </div>

              {/* Optional Server-Side Gemini AI Contextual Second Opinion */}
              <div className="mt-5 border-t border-slate-900/10 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#0B1020]">
                      Optional AI Contextual Second Opinion
                    </div>
                    <p className="text-xs text-slate-600">
                      Evaluate context & false-positive likelihood via server-side Gemini without replacing the transparent JS rules.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRequestAiOpinion}
                    disabled={aiLoading}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-900/15 bg-white px-3.5 py-2 text-xs font-medium text-[#0B1020] shadow-2xs transition-colors hover:border-[#0B1020] hover:bg-[#0B1020] hover:text-white disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                    <span>{aiLoading ? 'Evaluating...' : 'Run AI Second Opinion'}</span>
                  </button>
                </div>

                {aiError && (
                  <div className="mt-3 rounded-xl border border-rose-600/25 bg-rose-50 p-3 text-xs text-rose-800">
                    {aiError}
                  </div>
                )}

                {aiOpinion && (
                  <div className="mt-3 rounded-xl border border-blue-600/25 bg-blue-50 p-4 text-xs text-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-blue-800">
                      <span className="font-semibold">
                        AI Contextual Assessment · False-Positive Likelihood:{' '}
                        {aiOpinion.falsePositiveLikelihood}
                      </span>
                      <span className="font-mono text-[11px] text-blue-700/80">
                        {aiOpinion.model}
                      </span>
                    </div>
                    <p className="mt-2 leading-relaxed text-slate-800">{aiOpinion.assessment}</p>
                    <div className="mt-2 text-slate-700">
                      <strong className="text-[#0B1020]">Verification step:</strong>{' '}
                      {aiOpinion.recommendedVerification}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Transparent JS Rules Reference Accordion */}
          <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white shadow-xs">
            <button
              type="button"
              onClick={() => setShowRuleCatalog((prev) => !prev)}
              className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#0B1020] hover:bg-slate-50"
            >
              <span>Inspect All {TRANSPARENT_JS_RULES.length} Predefined JavaScript Rules</span>
              {showRuleCatalog ? (
                <ChevronUp className="h-4 w-4 text-slate-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-500" />
              )}
            </button>

            {showRuleCatalog && (
              <div className="overflow-x-auto border-t border-slate-900/10">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-900/10 bg-[#F4F5F7] text-slate-600">
                    <tr>
                      <th className="px-4 py-2.5 font-medium">Rule ID</th>
                      <th className="px-4 py-2.5 font-medium">Indicator</th>
                      <th className="px-4 py-2.5 text-right font-medium">Weight</th>
                      <th className="px-4 py-2.5 font-medium">Known False-Positive Caveat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/10">
                    {TRANSPARENT_JS_RULES.map((rule) => (
                      <tr key={rule.id} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-mono text-[11px] font-medium text-blue-700">
                          {rule.id}
                        </td>
                        <td className="px-4 py-2.5 font-medium text-[#0B1020]">{rule.name}</td>
                        <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-amber-700">
                          +{rule.weight}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">{rule.falsePositiveCaveat}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Scans */}
          {scanHistory.length > 0 && (
            <div className="rounded-2xl border border-slate-900/10 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-semibold text-[#0B1020]">
                Recent Automated Scans ({scanHistory.length})
              </h3>
              <div className="mt-3 divide-y divide-slate-900/10">
                {scanHistory.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setInputText(item.content);
                      setContentType(item.contentType);
                      setActiveResult(item);
                    }}
                    className="flex w-full items-center justify-between gap-4 py-2.5 text-left text-xs transition-colors hover:text-blue-700"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[#0B1020]">
                        {defangUrls(item.content)}
                      </div>
                      <div className="mt-0.5 text-slate-500">
                        <span className="font-mono">{item.id}</span> · {item.inferredCategory} ·{' '}
                        {formatShortDateTime(item.analyzedAt)}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-[#0B1020]">
                      {item.score}/100 ({item.verdict})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
