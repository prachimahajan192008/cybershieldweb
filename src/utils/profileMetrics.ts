import {
  ActiveTab,
  GamifiedProgress,
  TopicDomain,
} from '../types';

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  requirement: string;
}

export interface ComputedCyberProfile {
  xp: number;
  level: number;
  nextLevelXp: number;
  levelProgressPct: number;
  streakDays: number;
  hasActivity: boolean;
  dimensions: {
    knowledge: number | null;
    recognition: number | null;
    decision: number | null;
  };
  overallReadiness: number | null;
  simulationAccuracy: number | null;
  topicPerformance: Array<{
    topic: TopicDomain;
    score: number | null;
    attempts: number;
  }>;
  weakestTopics: TopicDomain[];
  strongestTopics: TopicDomain[];
  repeatedMistakes: string[];
  recommendedDifficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  recommendedNext: {
    title: string;
    description: string;
    targetTab: ActiveTab;
    actionLabel: string;
  };
  badges: AchievementBadge[];
  completedChallengesCount: number;
}

export const ALL_TOPICS: TopicDomain[] = [
  'Phishing',
  'UPI Fraud',
  'Social Engineering',
  'Password Security',
  'Privacy & Permissions',
  'Safe Online Behaviour',
];

export function createInitialGamifiedProgress(): GamifiedProgress {
  const today = new Date().toISOString().slice(0, 10);
  return {
    xp: 0,
    streakDays: 1,
    lastActiveDate: today,
    dailyMissionClaimedDate: null,
    initialAssessment: null,
    simulationOutcomes: [],
    escapeRoomRecords: [],
    labRecords: [],
    quizAttempts: [],
  };
}

function avg(nums: number[]): number | null {
  if (nums.length === 0) return null;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

/**
 * Computes the user's real Cyber Safety Profile exclusively from demonstrated performance.
 * Returns null for dimensions with zero data rather than fabricating random scores.
 */
export function computeCyberProfile(progress: GamifiedProgress): ComputedCyberProfile {
  const xp = progress.xp;
  const level = Math.floor(xp / 150) + 1;
  const currentLevelFloor = (level - 1) * 150;
  const nextLevelXp = level * 150;
  const levelProgressPct = Math.min(
    100,
    Math.round(((xp - currentLevelFloor) / 150) * 100)
  );

  const knowledgeSamples: number[] = [];
  const recognitionSamples: number[] = [];
  const decisionSamples: number[] = [];

  const topicBuckets: Record<TopicDomain, number[]> = {
    Phishing: [],
    'UPI Fraud': [],
    'Social Engineering': [],
    'Password Security': [],
    'Privacy & Permissions': [],
    'Safe Online Behaviour': [],
  };

  // 1. Initial Assessment
  if (progress.initialAssessment) {
    for (const ans of progress.initialAssessment.answers) {
      const score = ans.isCorrect ? 100 : 0;
      topicBuckets[ans.topic].push(score);
      if (ans.dimension === 'knowledge') knowledgeSamples.push(score);
      if (ans.dimension === 'recognition') recognitionSamples.push(score);
      if (ans.dimension === 'decision') decisionSamples.push(score);
    }
  }

  // 2. Quiz Attempts
  for (const q of progress.quizAttempts) {
    const score = q.isCorrect ? 100 : 0;
    topicBuckets[q.topic].push(score);
    if (q.dimension === 'knowledge') knowledgeSamples.push(score);
    if (q.dimension === 'recognition') recognitionSamples.push(score);
    if (q.dimension === 'decision') decisionSamples.push(score);
  }

  // 3. Simulations
  for (const sim of progress.simulationOutcomes) {
    topicBuckets[sim.topic].push(sim.score);
    recognitionSamples.push(sim.recognitionScore);
    decisionSamples.push(sim.decisionScore);
  }

  // 4. Escape Room
  for (const esc of progress.escapeRoomRecords) {
    topicBuckets['Social Engineering'].push(esc.score);
    recognitionSamples.push(esc.score);
    decisionSamples.push(esc.score);
  }

  // 5. Cyber Labs
  for (const lab of progress.labRecords) {
    topicBuckets[lab.topic].push(lab.score);
    knowledgeSamples.push(lab.score);
    if (lab.labId === 'url-lab' || lab.labId === 'permission-lab') {
      recognitionSamples.push(lab.score);
    }
  }

  const knowledge = avg(knowledgeSamples);
  const recognition = avg(recognitionSamples);
  const decision = avg(decisionSamples);

  const activeDims = [knowledge, recognition, decision].filter(
    (v): v is number => v !== null
  );
  const overallReadiness = avg(activeDims);

  const simulationAccuracy = avg(progress.simulationOutcomes.map((s) => s.score));

  const topicPerformance = ALL_TOPICS.map((topic) => ({
    topic,
    score: avg(topicBuckets[topic]),
    attempts: topicBuckets[topic].length,
  }));

  const attemptedTopics = topicPerformance.filter((t) => t.score !== null);
  const weakestTopics = attemptedTopics
    .filter((t) => (t.score ?? 100) < 70)
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    .map((t) => t.topic);

  const strongestTopics = attemptedTopics
    .filter((t) => (t.score ?? 0) >= 80)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .map((t) => t.topic);

  const mistakeSet = new Set<string>();
  for (const sim of progress.simulationOutcomes) {
    for (const m of sim.mistakes) mistakeSet.add(m);
  }
  const wrongQuizzes = progress.quizAttempts.filter((a) => !a.isCorrect);
  for (const w of wrongQuizzes.slice(0, 4)) {
    mistakeSet.add(`Missed ${w.topic} (${w.mode}): ${w.questionPrompt.slice(0, 88)}...`);
  }
  const repeatedMistakes = Array.from(mistakeSet).slice(0, 6);

  const recommendedDifficulty: 'Beginner' | 'Intermediate' | 'Advanced' =
    overallReadiness === null || overallReadiness < 55
      ? 'Beginner'
      : overallReadiness < 82
        ? 'Intermediate'
        : 'Advanced';

  const uniqueSims = new Set(progress.simulationOutcomes.map((s) => s.simId));
  const uniqueLabs = new Set(progress.labRecords.map((l) => l.labId));
  const escapeSolved = progress.escapeRoomRecords.some(
    (e) => e.completedStages >= e.totalStages
  );

  // Recommend concrete next step based on actual gaps
  let recommendedNext: ComputedCyberProfile['recommendedNext'];
  if (!progress.initialAssessment) {
    recommendedNext = {
      title: 'Complete Your 6-Scenario Cyber Safety Assessment',
      description:
        'Establish your real baseline across Knowledge, Recognition, and Decision-making so CyberShield can tailor simulations to your gaps.',
      targetTab: 'profile',
      actionLabel: 'Start Assessment',
    };
  } else if (weakestTopics.includes('UPI Fraud')) {
    recommendedNext = {
      title: 'Train in the UPI Fraud Simulator',
      description:
        'Your performance shows room to strengthen UPI collect-request and QR-to-receive fraud recognition.',
      targetTab: 'playground',
      actionLabel: 'Open Cyber Playground',
    };
  } else if (weakestTopics.includes('Phishing')) {
    recommendedNext = {
      title: 'Inspect Spoofed Domains in Phishing Detective & URL Lab',
      description:
        'Sharpen your domain inspection and sender verification skills in realistic simulated phishing cases.',
      targetTab: 'playground',
      actionLabel: 'Launch Phishing Detective',
    };
  } else if (weakestTopics.includes('Password Security') || weakestTopics.includes('Privacy & Permissions')) {
    recommendedNext = {
      title: 'Experiment Safely in Cyber Lab',
      description:
        'Explore password entropy, digital footprints, and excessive mobile app permissions hands-on.',
      targetTab: 'lab',
      actionLabel: 'Enter Cyber Lab',
    };
  } else if (!escapeSolved) {
    recommendedNext = {
      title: 'Solve Escape Room: "The Missing ₹25,000"',
      description:
        'Put your detective instincts to the test across 4 timed investigation stages.',
      targetTab: 'escape',
      actionLabel: 'Play Escape Room',
    };
  } else {
    recommendedNext = {
      title: `Take a ${recommendedDifficulty} Timed Quiz in Knowledge Arena`,
      description:
        'Maintain your streak and test speed under pressure across all cyber defence topics.',
      targetTab: 'arena',
      actionLabel: 'Enter Knowledge Arena',
    };
  }

  const badges: AchievementBadge[] = [
    {
      id: 'first-assessment',
      title: 'Baseline Calibrated',
      description: 'Completed the initial 6-scenario Cyber Safety Assessment.',
      unlocked: Boolean(progress.initialAssessment),
      requirement: 'Finish Initial Assessment',
    },
    {
      id: 'sim-defender',
      title: 'Field Simulator',
      description: 'Completed at least 2 interactive cybercrime simulations.',
      unlocked: uniqueSims.size >= 2,
      requirement: `${uniqueSims.size}/2 unique simulations`,
    },
    {
      id: 'playground-master',
      title: 'Playground Specialist',
      description: 'Completed all 5 Cyber Playground simulations.',
      unlocked: uniqueSims.size >= 5,
      requirement: `${uniqueSims.size}/5 simulations`,
    },
    {
      id: 'escape-detective',
      title: 'Case Closed: ₹25,000',
      description: 'Solved all stages of the Cyber Escape Room investigation.',
      unlocked: escapeSolved,
      requirement: 'Complete Escape Room mission',
    },
    {
      id: 'lab-scientist',
      title: 'Cyber Lab Experimenter',
      description: 'Completed 3 or more hands-on Cyber Labs.',
      unlocked: uniqueLabs.size >= 3,
      requirement: `${uniqueLabs.size}/3 unique labs`,
    },
    {
      id: 'arena-sharp',
      title: 'Sharp Recogniser',
      description: 'Answered at least 5 Knowledge Arena drills correctly.',
      unlocked: progress.quizAttempts.filter((a) => a.isCorrect).length >= 5,
      requirement: `${progress.quizAttempts.filter((a) => a.isCorrect).length}/5 correct answers`,
    },
  ];

  const completedChallengesCount =
    progress.simulationOutcomes.length +
    progress.escapeRoomRecords.length +
    progress.labRecords.length +
    progress.quizAttempts.length +
    (progress.initialAssessment ? 1 : 0);

  return {
    xp,
    level,
    nextLevelXp,
    levelProgressPct,
    streakDays: progress.streakDays,
    hasActivity: completedChallengesCount > 0,
    dimensions: { knowledge, recognition, decision },
    overallReadiness,
    simulationAccuracy,
    topicPerformance,
    weakestTopics,
    strongestTopics,
    repeatedMistakes,
    recommendedDifficulty,
    recommendedNext,
    badges,
    completedChallengesCount,
  };
}
