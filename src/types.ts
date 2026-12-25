export type ContentType = 'url' | 'email' | 'sms' | 'whatsapp' | 'social';

export type AutomatedVerdict = 'Safe' | 'Low Risk' | 'Suspicious' | 'High Risk';

export type ManualClassification = 'pending' | 'legitimate' | 'suspicious' | 'inconclusive';

export type ReportStatus =
  | 'Submitted'
  | 'Review Requested'
  | 'Under Review'
  | 'Cleared (False Positive)'
  | 'Confirmed Suspicious'
  | 'Inconclusive — Unresolved';

export type FraudCategory =
  | 'Phishing'
  | 'UPI Fraud'
  | 'Banking Scam'
  | 'Fake Customer Care'
  | 'Social Media Fraud'
  | 'Investment Scam'
  | 'Online Shopping Fraud'
  | 'Identity Impersonation'
  | 'Other';

export interface TriggeredRule {
  id: string;
  name: string;
  category: 'Social Engineering' | 'Link & Domain' | 'Payment Fraud' | 'Credential Theft';
  weight: number;
  severity: 'low' | 'medium' | 'high';
  matchedTerms: string[];
  explanation: string;
  falsePositiveCaveat: string;
}

export interface DomainVerificationInfo {
  extractedDomain: string;
  rootDomain: string;
  protocol: 'https' | 'http' | 'none';
  authority:
    | 'official_government'
    | 'verified_trusted'
    | 'spoofed_impersonation'
    | 'unverified_external';
  authorityLabel: string;
  isStandaloneUrl: boolean;
}

export interface LiveUrlVerification {
  url: string;
  hostname: string;
  rootDomain: string;
  dnsExists: boolean;
  resolvedIpsCount: number;
  httpsReachable: boolean;
  tlsValid: boolean;
  httpStatus: number | null;
  isOfficialGov: boolean;
  isVerifiedTrusted: boolean;
  status:
    | 'verified_official'
    | 'verified_reachable'
    | 'unverified_reachable'
    | 'nonexistent_domain'
    | 'unreachable_or_tls_error'
    | 'blocked_private_host';
  summary: string;
  checkedAt: string;
}

export interface AutomatedScanResult {
  id: string;
  contentType: ContentType;
  content: string;
  score: number;
  verdict: AutomatedVerdict;
  confidence: 'Low' | 'Moderate' | 'High';
  inferredCategory: FraudCategory;
  triggeredRules: TriggeredRule[];
  summary: string;
  recommendedAction: string;
  falsePositiveRiskNote: string;
  domainInfo?: DomainVerificationInfo | null;
  analyzedAt: string;
}

export interface ReviewAuditEntry {
  id: string;
  actor: string;
  role: 'Citizen' | 'Reviewer' | 'Automated Engine';
  action: string;
  note: string;
  timestamp: string;
}

export interface ManualReviewState {
  classification: ManualClassification;
  reviewerName: string | null;
  reason: string;
  reviewedAt: string | null;
  reviewRequested: boolean;
  reviewRequestReason: string;
  reviewRequestedAt: string | null;
}

export interface FraudReport {
  id: string;
  referenceId: string;
  title: string;
  category: FraudCategory;
  contentType: ContentType;
  content: string;
  suspectedTarget: string;
  incidentDate: string;
  financialLoss: number;
  reporterNote: string;
  status: ReportStatus;
  automatedAnalysis: AutomatedScanResult;
  manualReview: ManualReviewState;
  auditTrail: ReviewAuditEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface UpiCommunityEntry {
  id: string;
  upiId: string;
  maskedUpiId: string;
  tactic: string;
  verificationTier: 'user_submitted' | 'moderator_reviewed' | 'officially_verified';
  reportCount: number;
  summary: string;
  updatedAt: string;
}

export type ArenaMode =
  | 'Identify the Scam'
  | 'Spot the Red Flags'
  | 'Myth vs Fact'
  | 'Match Attack to Technique'
  | 'Scenario Challenge';

export type TopicDomain =
  | 'Phishing'
  | 'UPI Fraud'
  | 'Social Engineering'
  | 'Password Security'
  | 'Privacy & Permissions'
  | 'Safe Online Behaviour';

export interface ArenaQuestion {
  id: string;
  mode: ArenaMode;
  topic: TopicDomain;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  dimension: 'knowledge' | 'recognition' | 'decision';
  prompt: string;
  scenario: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  safetyTip: string;
  xpReward: number;
}

export interface QuizAttemptRecord {
  id: string;
  questionId: string;
  questionPrompt: string;
  topic: TopicDomain;
  mode: ArenaMode;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  dimension: 'knowledge' | 'recognition' | 'decision';
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  xpEarned: number;
  completedAt: string;
}

export type SimulationId =
  | 'phishing-detective'
  | 'upi-simulator'
  | 'social-engineering'
  | 'fake-job-detective'
  | 'shopping-scam';

export interface SimulationOutcome {
  id: string;
  simId: SimulationId;
  title: string;
  topic: TopicDomain;
  score: number; // 0-100
  recognitionScore: number; // 0-100
  decisionScore: number; // 0-100
  mistakes: string[];
  xpEarned: number;
  completedAt: string;
}

export interface EscapeRoomRecord {
  missionId: string;
  missionTitle: string;
  completedStages: number;
  totalStages: number;
  score: number;
  timeRemainingSec: number;
  hintsUsed: number;
  xpEarned: number;
  completedAt: string;
}

export type LabId =
  | 'password-lab'
  | 'url-lab'
  | 'footprint-lab'
  | 'encryption-lab'
  | 'permission-lab';

export interface LabProgressRecord {
  labId: LabId;
  topic: TopicDomain;
  score: number;
  xpEarned: number;
  completedAt: string;
}

export interface InitialAssessmentResult {
  completedAt: string;
  answers: Array<{
    questionId: string;
    topic: TopicDomain;
    dimension: 'knowledge' | 'recognition' | 'decision';
    isCorrect: boolean;
  }>;
  overallScore: number;
}

export interface GamifiedProgress {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  dailyMissionClaimedDate: string | null;
  initialAssessment: InitialAssessmentResult | null;
  simulationOutcomes: SimulationOutcome[];
  escapeRoomRecords: EscapeRoomRecord[];
  labRecords: LabProgressRecord[];
  quizAttempts: QuizAttemptRecord[];
}

export interface AiSecondOpinion {
  assessment: string;
  falsePositiveLikelihood: 'Low' | 'Moderate' | 'High';
  keySignals: string[];
  recommendedVerification: string;
  model: string;
}

export interface AiCoachResponse {
  headline: string;
  diagnosis: string;
  strengths: string[];
  priorityGaps: string[];
  actionPlan: Array<{
    title: string;
    targetModule: ActiveTab;
    reason: string;
  }>;
  model: string;
}

export type ActiveTab =
  | 'dashboard'
  | 'playground'
  | 'escape'
  | 'arena'
  | 'lab'
  | 'profile'
  | 'protocol'
  | 'checker'
  | 'reports'
  | 'upi';

export type UserRole = 'citizen' | 'reviewer';
export type Language = 'en' | 'hi';
