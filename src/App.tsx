import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Brain,
  FileText,
  FlaskConical,
  Gamepad2,
  HeartHandshake,
  KeyRound,
  LayoutDashboard,
  Menu,
  Scale,
  Search,
  Shield,
  Smartphone,
  Trophy,
  X,
} from 'lucide-react';
import { CyberEscapeRoomView } from './components/CyberEscapeRoomView';
import { CyberLabView } from './components/CyberLabView';
import { CyberPlaygroundView } from './components/CyberPlaygroundView';
import { CyberProfileCoachView } from './components/CyberProfileCoachView';
import { DashboardView } from './components/DashboardView';
import { DefenceProtocolView } from './components/DefenceProtocolView';
import { FraudReportingView } from './components/FraudReportingView';
import { KnowledgeArenaView } from './components/KnowledgeArenaView';
import { ReportReviewModal } from './components/ReportReviewModal';
import { SeniorModeView } from './components/SeniorModeView';
import { SuspiciousCheckerView } from './components/SuspiciousCheckerView';
import { UpiSafetyView } from './components/UpiSafetyView';
import { UI_COPY } from './data/i18n';
import {
  createInitialFraudReports,
  INITIAL_UPI_COMMUNITY_ENTRIES,
} from './data/seedData';
import { analyzeContentWithRules } from './engine/scamRules';
import {
  ActiveTab,
  AutomatedScanResult,
  ContentType,
  EscapeRoomRecord,
  FraudCategory,
  FraudReport,
  GamifiedProgress,
  InitialAssessmentResult,
  LabProgressRecord,
  Language,
  ManualClassification,
  QuizAttemptRecord,
  ReportStatus,
  SimulationOutcome,
  UpiCommunityEntry,
  UserRole,
} from './types';
import {
  computeCyberProfile,
  createInitialGamifiedProgress,
} from './utils/profileMetrics';

const STORAGE_KEYS = {
  reports: 'cybershield_t4_reports_v1',
  scans: 'cybershield_t4_scans_v1',
  upi: 'cybershield_t4_upi_v1',
  gamified: 'cybershield_gamified_progress_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function updateDailyStreak(prev: GamifiedProgress): Pick<GamifiedProgress, 'streakDays' | 'lastActiveDate'> {
  const today = new Date().toISOString().slice(0, 10);
  if (prev.lastActiveDate === today) {
    return { streakDays: prev.streakDays, lastActiveDate: today };
  }
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const nextStreak = prev.lastActiveDate === yesterday ? prev.streakDays + 1 : 1;
  return { streakDays: nextStreak, lastActiveDate: today };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [seniorMode, setSeniorMode] = useState(false);
  const [userRole, setUserRole] = useState<UserRole>('reviewer');
  const [language, setLanguage] = useState<Language>('en');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [reports, setReports] = useState<FraudReport[]>(() =>
    readStorage(STORAGE_KEYS.reports, createInitialFraudReports())
  );
  const [scanHistory, setScanHistory] = useState<AutomatedScanResult[]>(() =>
    readStorage(STORAGE_KEYS.scans, [])
  );
  const [upiEntries, setUpiEntries] = useState<UpiCommunityEntry[]>(() =>
    readStorage(STORAGE_KEYS.upi, INITIAL_UPI_COMMUNITY_ENTRIES)
  );
  const [gamifiedProgress, setGamifiedProgress] = useState<GamifiedProgress>(() =>
    readStorage(STORAGE_KEYS.gamified, createInitialGamifiedProgress())
  );

  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [prefillScan, setPrefillScan] = useState<AutomatedScanResult | null>(null);
  const [prefillRequestReview, setPrefillRequestReview] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
    } catch {
      // ignore storage quota errors
    }
  }, [reports]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.scans, JSON.stringify(scanHistory));
    } catch {
      // ignore
    }
  }, [scanHistory]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.upi, JSON.stringify(upiEntries));
    } catch {
      // ignore
    }
  }, [upiEntries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.gamified,
        JSON.stringify(gamifiedProgress)
      );
    } catch {
      // ignore
    }
  }, [gamifiedProgress]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const cyberProfile = useMemo(
    () => computeCyberProfile(gamifiedProgress),
    [gamifiedProgress]
  );

  const selectedReport = useMemo(
    () => reports.find((r) => r.id === selectedReportId) ?? null,
    [reports, selectedReportId]
  );

  const unresolvedUltronCount = useMemo(
    () => reports.filter((r) => r.manualReview.classification !== 'legitimate').length,
    [reports]
  );

  const t = UI_COPY[language];

  // Gamified Progress Handlers
  const handleCompleteAssessment = (result: InitialAssessmentResult) => {
    setGamifiedProgress((prev) => {
      const streak = updateDailyStreak(prev);
      const bonusXp = prev.initialAssessment ? 20 : 60;
      return {
        ...prev,
        ...streak,
        xp: prev.xp + bonusXp,
        initialAssessment: result,
      };
    });
    showToast(
      `Initial Cyber Safety Assessment completed (${result.overallScore}%). Your Cyber Safety Profile is now live.`
    );
  };

  const handleCompleteSimulation = (outcome: SimulationOutcome) => {
    setGamifiedProgress((prev) => {
      const streak = updateDailyStreak(prev);
      return {
        ...prev,
        ...streak,
        xp: prev.xp + outcome.xpEarned,
        simulationOutcomes: [outcome, ...prev.simulationOutcomes].slice(0, 50),
      };
    });
    showToast(
      `Completed ${outcome.title} (${outcome.score}%) · +${outcome.xpEarned} XP logged to your profile.`
    );
  };

  const handleCompleteEscapeMission = (record: EscapeRoomRecord) => {
    setGamifiedProgress((prev) => {
      const streak = updateDailyStreak(prev);
      return {
        ...prev,
        ...streak,
        xp: prev.xp + record.xpEarned,
        escapeRoomRecords: [record, ...prev.escapeRoomRecords].slice(0, 20),
      };
    });
    showToast(
      `Escape Room "${record.missionTitle}" finished (${record.score}%) · +${record.xpEarned} XP.`
    );
  };

  const handleCompleteLab = (record: LabProgressRecord) => {
    setGamifiedProgress((prev) => {
      const streak = updateDailyStreak(prev);
      const alreadyDone = prev.labRecords.some((l) => l.labId === record.labId);
      const xpGain = alreadyDone ? 10 : record.xpEarned;
      const filtered = prev.labRecords.filter((l) => l.labId !== record.labId);
      return {
        ...prev,
        ...streak,
        xp: prev.xp + xpGain,
        labRecords: [record, ...filtered],
      };
    });
    showToast(`Cyber Lab experiment saved (${record.score}%). Profile updated.`);
  };

  const handleRecordQuizAttempt = (attempt: QuizAttemptRecord) => {
    setGamifiedProgress((prev) => {
      const streak = updateDailyStreak(prev);
      return {
        ...prev,
        ...streak,
        xp: prev.xp + attempt.xpEarned,
        quizAttempts: [attempt, ...prev.quizAttempts].slice(0, 120),
      };
    });
  };

  const handleClaimDailyMission = (bonusXp: number) => {
    const today = new Date().toISOString().slice(0, 10);
    setGamifiedProgress((prev) => {
      if (prev.dailyMissionClaimedDate === today) return prev;
      const streak = updateDailyStreak(prev);
      return {
        ...prev,
        ...streak,
        xp: prev.xp + bonusXp,
        dailyMissionClaimedDate: today,
      };
    });
    showToast(`Daily Cybersecurity Challenge complete! +${bonusXp} bonus XP claimed.`);
  };

  const handleResetGamifiedProgress = () => {
    setGamifiedProgress(createInitialGamifiedProgress());
    showToast('Learning progress reset to a fresh baseline.');
  };

  // Track 04 Live Defence Handlers (Preserved Intact)
  const handleRecordScan = (result: AutomatedScanResult) => {
    setScanHistory((prev) => [result, ...prev.filter((s) => s.id !== result.id)].slice(0, 20));
  };

  const handleEscalateToReport = (
    scan: AutomatedScanResult,
    requestFalsePositiveReview: boolean
  ) => {
    setPrefillScan(scan);
    setPrefillRequestReview(requestFalsePositiveReview);
    setActiveTab('reports');
    showToast(
      requestFalsePositiveReview
        ? 'Loaded scan into Fraud Reporting with Manual Review Request pre-selected.'
        : 'Loaded automated scan snapshot into Fraud Reporting.'
    );
  };

  const handleCreateReport = (input: {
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
  }) => {
    const now = new Date().toISOString();
    const scan =
      input.existingScan ?? analyzeContentWithRules(input.content, input.contentType);
    const shortId = Math.random().toString(36).slice(2, 6).toUpperCase();
    const refDate = input.incidentDate.replace(/-/g, '');
    const referenceId = `CS-${refDate}-${shortId}`;

    const initialStatus: ReportStatus = input.requestFalsePositiveReview
      ? 'Review Requested'
      : 'Submitted';

    const newReport: FraudReport = {
      id: `rep-${Date.now().toString(36)}`,
      referenceId,
      title: input.title,
      category: input.category,
      contentType: input.contentType,
      content: input.content,
      suspectedTarget: input.suspectedTarget || 'Not specified',
      incidentDate: input.incidentDate,
      financialLoss: input.financialLoss,
      reporterNote: input.reporterNote,
      status: initialStatus,
      automatedAnalysis: scan,
      manualReview: {
        classification: 'pending',
        reviewerName: null,
        reason: '',
        reviewedAt: null,
        reviewRequested: input.requestFalsePositiveReview,
        reviewRequestReason: input.reviewRequestReason,
        reviewRequestedAt: input.requestFalsePositiveReview ? now : null,
      },
      auditTrail: [
        {
          id: `aud-${Date.now()}-1`,
          actor: 'Rule Engine',
          role: 'Automated Engine',
          action: `Automated Flag (${scan.score}/100 · ${scan.verdict})`,
          note: scan.summary,
          timestamp: scan.analyzedAt,
        },
        {
          id: `aud-${Date.now()}-2`,
          actor: 'Citizen Reporter',
          role: 'Citizen',
          action: input.requestFalsePositiveReview
            ? 'Submitted Report & Requested Manual Review'
            : 'Submitted Fraud Report',
          note:
            input.reviewRequestReason ||
            input.reporterNote ||
            'Submitted to CyberShield tracking dashboard.',
          timestamp: now,
        },
      ],
      createdAt: now,
      updatedAt: now,
    };

    setReports((prev) => [newReport, ...prev]);
    setSelectedReportId(newReport.id);
    showToast(
      `Report ${referenceId} created and queued in U.L.T.R.O.N. (${initialStatus}).`
    );
  };

  const handleRequestReview = (reportId: string, reason: string) => {
    const now = new Date().toISOString();
    setReports((prev) =>
      prev.map((report) => {
        if (report.id !== reportId) return report;
        return {
          ...report,
          status:
            report.manualReview.classification === 'legitimate'
              ? report.status
              : 'Review Requested',
          manualReview: {
            ...report.manualReview,
            reviewRequested: true,
            reviewRequestReason: reason,
            reviewRequestedAt: now,
          },
          auditTrail: [
            ...report.auditTrail,
            {
              id: `aud-${Date.now()}`,
              actor: 'Citizen Reporter',
              role: 'Citizen',
              action: 'Requested Manual Review',
              note: reason,
              timestamp: now,
            },
          ],
          updatedAt: now,
        };
      })
    );
    showToast('Manual review request recorded and flagged for reviewer adjudication.');
  };

  const handleSubmitManualReview = (
    reportId: string,
    classification: Exclude<ManualClassification, 'pending'>,
    reviewerName: string,
    reason: string
  ) => {
    const now = new Date().toISOString();
    const nextStatus: ReportStatus =
      classification === 'legitimate'
        ? 'Cleared (False Positive)'
        : classification === 'suspicious'
          ? 'Confirmed Suspicious'
          : 'Inconclusive — Unresolved';

    const actionLabel =
      classification === 'legitimate'
        ? 'Classified Legitimate — Moved to J.A.R.V.I.S.'
        : classification === 'suspicious'
          ? 'Classified Suspicious — Retained in U.L.T.R.O.N.'
          : 'Classified Inconclusive — Kept Unresolved in U.L.T.R.O.N.';

    setReports((prev) =>
      prev.map((report) => {
        if (report.id !== reportId) return report;
        return {
          ...report,
          status: nextStatus,
          manualReview: {
            ...report.manualReview,
            classification,
            reviewerName,
            reason,
            reviewedAt: now,
          },
          auditTrail: [
            ...report.auditTrail,
            {
              id: `aud-${Date.now()}`,
              actor: reviewerName,
              role: 'Reviewer',
              action: actionLabel,
              note: reason,
              timestamp: now,
            },
          ],
          updatedAt: now,
        };
      })
    );

    setSelectedReportId(null);
    setActiveTab('protocol');
    showToast(
      classification === 'legitimate'
        ? 'Report cleared as Legitimate and moved to J.A.R.V.I.S. Original automated result retained.'
        : classification === 'inconclusive'
          ? 'Report classified Inconclusive and kept unresolved under U.L.T.R.O.N.'
          : 'Report confirmed Suspicious and retained under U.L.T.R.O.N.'
    );
  };

  const handleOpenFalsePositiveDemo = () => {
    const demoReport =
      reports.find((r) => r.referenceId === 'CS-20261208-FP01') ?? reports[0];
    if (demoReport) {
      setUserRole('reviewer');
      setSelectedReportId(demoReport.id);
    }
  };

  const handleResetDemoData = () => {
    const fresh = createInitialFraudReports();
    setReports(fresh);
    setUpiEntries(INITIAL_UPI_COMMUNITY_ENTRIES);
    setSelectedReportId(null);
    showToast('Sample reports restored. Case CS-20261208-FP01 is ready for false-positive review.');
  };

  // Full Senior Citizen Mode Experience
  if (seniorMode) {
    return (
      <SeniorModeView
        language={language}
        onChangeLanguage={setLanguage}
        onExitSeniorMode={() => setSeniorMode(false)}
      />
    );
  }

  type NavItem = {
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  };

  const learningNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'playground', label: 'Cyber Playground', icon: Gamepad2 },
    { id: 'escape', label: 'Escape Room', icon: KeyRound },
    { id: 'arena', label: 'Knowledge Arena', icon: Trophy },
    { id: 'lab', label: 'Cyber Lab', icon: FlaskConical },
    { id: 'profile', label: 'My Cyber Profile', icon: Brain },
  ];

  const defenceNavItems: NavItem[] = [
    {
      id: 'protocol',
      label: t.navProtocol,
      icon: Scale,
      count: unresolvedUltronCount,
    },
    { id: 'checker', label: t.navChecker, icon: Search },
    { id: 'reports', label: t.navReports, icon: FileText, count: reports.length },
    { id: 'upi', label: t.navUpi, icon: Smartphone },
  ];

  const breadcrumbMap: Record<ActiveTab, string> = {
    dashboard: 'Dashboard',
    playground: 'Cyber Playground',
    escape: 'Cyber Escape Room',
    arena: 'Cyber Knowledge Arena',
    lab: 'Cyber Lab',
    profile: 'My Cyber Profile & AI Coach',
    protocol: 'J.A.R.V.I.S. vs U.L.T.R.O.N. Protocol',
    checker: 'Suspicious Content Checker',
    reports: 'Cyber Fraud Reporting',
    upi: 'UPI Safety Checker',
  };

  const renderNavGroup = (
    title: string,
    items: NavItem[],
    closeMobile = false
  ) => (
    <div className="space-y-1">
      <div className="px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-slate-400">
        {title}
      </div>
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveTab(item.id);
              if (closeMobile) setMobileNavOpen(false);
            }}
            className={`relative flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'text-white'
                : 'text-slate-600 hover:bg-slate-900/[0.04] hover:text-[#0B1020]'
            }`}
          >
            {isActive && !closeMobile && (
              <motion.span
                layoutId="active-nav-highlight"
                transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                className="absolute inset-0 rounded-xl bg-[#0B1020] shadow-sm"
              />
            )}
            {isActive && closeMobile && (
              <span className="absolute inset-0 rounded-xl bg-[#0B1020]" />
            )}
            <span className="relative z-10 flex items-center gap-2.5 truncate">
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-[#71DCFF]' : 'text-slate-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </span>
            {typeof item.count === 'number' && (
              <span
                className={`relative z-10 font-mono text-xs tabular-nums ${
                  isActive ? 'text-slate-300' : 'text-slate-400'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F0F0F0] text-[#0B1020] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-slate-900/10 bg-white lg:flex">
        <div className="flex flex-col overflow-y-auto">
          <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-slate-900/8 px-6">
            <div className="warp-mesh-sapphire flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-sm">
              <Shield className="h-4 w-4 text-white" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-lg font-semibold tracking-tight text-[#0B1020] whitespace-nowrap block leading-none">
                {t.brand}
              </span>
              <span className="text-[11px] font-mono tabular-nums text-slate-500 whitespace-nowrap block mt-0.5">
                Lvl {cyberProfile.level} · {cyberProfile.xp} XP
              </span>
            </div>
          </div>

          <nav className="space-y-4 p-3" aria-label="Primary Workspace Navigation">
            {renderNavGroup('Learn & Play', learningNavItems)}
            {renderNavGroup('Live Defence Tools', defenceNavItems)}
          </nav>
        </div>

        {/* Workspace Controls: Senior Mode, Role & Language */}
        <div className="space-y-3 border-t border-slate-900/8 p-4">
          <button
            type="button"
            onClick={() => setSeniorMode(true)}
            className="warp-mesh-solar flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.01] active:scale-[0.99]"
          >
            <HeartHandshake className="h-4 w-4 text-white" />
            <span>Senior Citizen Mode</span>
          </button>

          <div>
            <div className="mb-1 text-[11px] font-medium text-slate-500">
              Defence Review Role
            </div>
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-1">
              <button
                type="button"
                onClick={() => setUserRole('citizen')}
                className={`whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                  userRole === 'citizen'
                    ? 'bg-white text-[#0B1020] shadow-xs'
                    : 'text-slate-500 hover:text-[#0B1020]'
                }`}
              >
                {t.roleCitizen}
              </button>
              <button
                type="button"
                onClick={() => setUserRole('reviewer')}
                className={`whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                  userRole === 'reviewer'
                    ? 'bg-white text-[#0B1020] shadow-xs'
                    : 'text-slate-500 hover:text-[#0B1020]'
                }`}
              >
                {t.roleReviewer}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Language</span>
            <div className="flex items-center gap-1 rounded-lg border border-slate-900/10 bg-[#F4F5F7] p-0.5">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  language === 'en' ? 'bg-white text-[#0B1020] shadow-xs' : 'text-slate-500'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  language === 'hi' ? 'bg-white text-[#0B1020] shadow-xs' : 'text-slate-500'
                }`}
              >
                हिन्दी
              </button>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-slate-500">
            For live financial cyber fraud in India, dial{' '}
            <span className="font-mono font-semibold text-[#0B1020]">1930</span>.
          </p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 flex w-72 flex-col justify-between overflow-y-auto border-r border-slate-900/10 bg-white p-4 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-slate-900/8 pb-4">
                <div className="flex items-center gap-2">
                  <div className="warp-mesh-sapphire flex h-7 w-7 items-center justify-center rounded-lg">
                    <Shield className="h-4 w-4 text-white" />
                  </div>
                  <span className="font-display text-lg font-semibold text-[#0B1020]">
                    {t.brand}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#0B1020]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-3 space-y-4">
                {renderNavGroup('Learn & Play', learningNavItems, true)}
                {renderNavGroup('Live Defence Tools', defenceNavItems, true)}
              </nav>
            </div>

            <div className="mt-4 space-y-3 border-t border-slate-900/8 pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setSeniorMode(true);
                }}
                className="warp-mesh-solar flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-white"
              >
                <HeartHandshake className="h-4 w-4 text-white" />
                <span>Senior Citizen Mode</span>
              </button>
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-900/10 bg-[#F4F5F7] p-1">
                <button
                  type="button"
                  onClick={() => setUserRole('citizen')}
                  className={`rounded-lg py-1.5 text-xs font-medium ${
                    userRole === 'citizen' ? 'bg-white text-[#0B1020] shadow-xs' : 'text-slate-500'
                  }`}
                >
                  {t.roleCitizen}
                </button>
                <button
                  type="button"
                  onClick={() => setUserRole('reviewer')}
                  className={`rounded-lg py-1.5 text-xs font-medium ${
                    userRole === 'reviewer' ? 'bg-white text-[#0B1020] shadow-xs' : 'text-slate-500'
                  }`}
                >
                  {t.roleReviewer}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="studio-canvas-bg flex min-w-0 flex-1 flex-col">
        {/* Clean Single-Row Top Bar Contract */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-900/8 bg-[#F0F0F0]/88 px-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-900/12 bg-white p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="font-display font-semibold text-[#0B1020] whitespace-nowrap lg:hidden">
                {t.brand}
              </span>
              <span className="text-slate-400 lg:hidden" aria-hidden="true">/</span>
              <span className="truncate font-medium text-slate-700">
                {breadcrumbMap[activeTab]}
              </span>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => setActiveTab('checker')}
            className="whitespace-nowrap shrink-0 rounded-xl bg-[#0B1020] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#19233C]"
          >
            {t.ctaScan}
          </motion.button>
        </header>

        {/* Live Action Feedback Banner */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="border-b border-[#0356E8]/20 bg-[#0356E8]/[0.08] px-4 py-2.5 text-xs text-[#0B1020] backdrop-blur sm:px-8"
            >
              <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
                <span className="font-medium">{toastMessage}</span>
                <button
                  type="button"
                  onClick={() => setToastMessage(null)}
                  className="shrink-0 font-semibold text-[#0356E8] hover:underline"
                >
                  Dismiss
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Module Viewport */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
          {activeTab === 'dashboard' && (
            <DashboardView
              progress={gamifiedProgress}
              profile={cyberProfile}
              reports={reports}
              onNavigate={setActiveTab}
              onEnterSeniorMode={() => setSeniorMode(true)}
            />
          )}

          {activeTab === 'playground' && (
            <CyberPlaygroundView
              completedOutcomes={gamifiedProgress.simulationOutcomes}
              onCompleteSimulation={handleCompleteSimulation}
            />
          )}

          {activeTab === 'escape' && (
            <CyberEscapeRoomView
              records={gamifiedProgress.escapeRoomRecords}
              onCompleteMission={handleCompleteEscapeMission}
            />
          )}

          {activeTab === 'arena' && (
            <KnowledgeArenaView
              progress={gamifiedProgress}
              profile={cyberProfile}
              onRecordQuizAttempt={handleRecordQuizAttempt}
              onClaimDailyMission={handleClaimDailyMission}
            />
          )}

          {activeTab === 'lab' && (
            <CyberLabView
              labRecords={gamifiedProgress.labRecords}
              onCompleteLab={handleCompleteLab}
            />
          )}

          {activeTab === 'profile' && (
            <CyberProfileCoachView
              progress={gamifiedProgress}
              profile={cyberProfile}
              onCompleteAssessment={handleCompleteAssessment}
              onNavigate={setActiveTab}
              onResetProgress={handleResetGamifiedProgress}
            />
          )}

          {activeTab === 'protocol' && (
            <DefenceProtocolView
              reports={reports}
              language={language}
              userRole={userRole}
              onSelectReport={(report) => setSelectedReportId(report.id)}
              onOpenFalsePositiveDemo={handleOpenFalsePositiveDemo}
              onResetDemoData={handleResetDemoData}
              onNavigateToChecker={() => setActiveTab('checker')}
            />
          )}

          {activeTab === 'checker' && (
            <SuspiciousCheckerView
              scanHistory={scanHistory}
              initialSample={null}
              onRecordScan={handleRecordScan}
              onEscalateToReport={handleEscalateToReport}
            />
          )}

          {activeTab === 'reports' && (
            <FraudReportingView
              reports={reports}
              userRole={userRole}
              prefillScan={prefillScan}
              prefillRequestReview={prefillRequestReview}
              onClearPrefill={() => {
                setPrefillScan(null);
                setPrefillRequestReview(false);
              }}
              onCreateReport={handleCreateReport}
              onSelectReport={(report) => setSelectedReportId(report.id)}
            />
          )}

          {activeTab === 'upi' && (
            <UpiSafetyView
              communityEntries={upiEntries}
              onAddUpiReport={(entry) => {
                setUpiEntries((prev) => [entry, ...prev]);
                showToast(`Masked UPI entry ${entry.maskedUpiId} submitted for moderation.`);
              }}
            />
          )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Report Review & Manual Classification Modal */}
      <AnimatePresence>
        {selectedReport && (
          <ReportReviewModal
            report={selectedReport}
            userRole={userRole}
            onSwitchRole={setUserRole}
            onClose={() => setSelectedReportId(null)}
            onRequestReview={handleRequestReview}
            onSubmitManualReview={handleSubmitManualReview}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
