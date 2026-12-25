import { ArenaQuestion, TopicDomain } from '../types';

export interface InitialAssessmentQuestion {
  id: string;
  topic: TopicDomain;
  dimension: 'knowledge' | 'recognition' | 'decision';
  prompt: string;
  scenario: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const INITIAL_ASSESSMENT_QUESTIONS: InitialAssessmentQuestion[] = [
  {
    id: 'assess-1',
    topic: 'Phishing',
    dimension: 'recognition',
    prompt: 'Which part of this URL proves it is NOT the official State Bank website?',
    scenario: 'https://sbi-online-kyc.verify-alert-in.xyz/login/update',
    options: [
      'It uses https:// instead of http://',
      'The true root domain is verify-alert-in.xyz, not sbi.co.in',
      'It contains the word login in the path',
      'The URL is slightly longer than 30 characters',
    ],
    correctIndex: 1,
    explanation:
      'Attackers put trusted brand names into the subdomain (sbi-online-kyc). Always inspect the root domain right before the first single slash—here it is verify-alert-in.xyz.',
  },
  {
    id: 'assess-2',
    topic: 'UPI Fraud',
    dimension: 'knowledge',
    prompt: 'When do you need to enter your UPI PIN or scan a payment QR code?',
    scenario:
      'A buyer on a classifieds site offers to pay ₹4,500 for your old bicycle and sends a QR code saying "Scan and enter PIN to receive the money."',
    options: [
      'Only when receiving money above ₹2,000',
      'Whenever a merchant sends a refund QR code',
      'ONLY when sending money out of your bank account—never to receive money',
      'Both when sending and receiving money via UPI Collect',
    ],
    correctIndex: 2,
    explanation:
      'Entering a UPI PIN or approving a Collect Request ALWAYS debits money from your account. Receiving money never requires a PIN or scanning a QR code.',
  },
  {
    id: 'assess-3',
    topic: 'Social Engineering',
    dimension: 'decision',
    prompt: 'What is the safest immediate action during this phone call?',
    scenario:
      'A caller claiming to be from your bank fraud desk says ₹19,800 is being debited right now and demands you read back the 6-digit OTP just sent to your phone to "cancel the transaction."',
    options: [
      'Read the OTP quickly so the debit gets blocked in time',
      'Ask the caller for their employee ID and then share the OTP',
      'Disconnect immediately, never share the OTP, and verify directly via your official bank app or helpline on the back of your card',
      'Forward the SMS to the caller on WhatsApp instead of reading it aloud',
    ],
    correctIndex: 2,
    explanation:
      'Real banks never need an OTP to cancel a debit—reading that OTP actually authorizes the scammer’s transaction. Hang up and check via official channels.',
  },
  {
    id: 'assess-4',
    topic: 'Password Security',
    dimension: 'knowledge',
    prompt: 'Which password habit gives the strongest practical protection against credential stuffing and brute force?',
    scenario:
      'You are setting up logins for your primary email, banking portal, and shopping accounts.',
    options: [
      'Using one complex 10-character password across all sites so you never forget it',
      'Using your name + birth year + @123 on each account',
      'Using a unique 14+ character passphrase per account plus Two-Factor Authentication (2FA)',
      'Changing the last digit of the same password every month',
    ],
    correctIndex: 2,
    explanation:
      'Length and uniqueness defeat both automated guessing and leaked-database reuse attacks. Pairing unique passphrases with 2FA stops most account takeovers.',
  },
  {
    id: 'assess-5',
    topic: 'Privacy & Permissions',
    dimension: 'recognition',
    prompt: 'Which permission request is the clearest red flag on a basic PDF reader or flashlight app?',
    scenario:
      'During installation from a forwarded WhatsApp APK link, a free utility app asks for permissions.',
    options: [
      'Screen brightness adjustment',
      'Read SMS, Accessibility Service, and Contact List access',
      'Dark mode display preference',
      'App language selection',
    ],
    correctIndex: 1,
    explanation:
      'Malicious apps abuse Read SMS to intercept bank OTPs and Accessibility Service to read screens or tap "Approve" invisibly. Never sideload unknown APKs.',
  },
  {
    id: 'assess-6',
    topic: 'Safe Online Behaviour',
    dimension: 'decision',
    prompt: 'An online store advertises a ₹75,000 smartphone for ₹9,999 with "UPI Only — No COD — Offer ends in 04:59." What should you do?',
    scenario:
      'You clicked an Instagram ad leading to deals-mega-flash.shop with no GST number, no verifiable address, and copied reviews.',
    options: [
      'Pay quickly via UPI before the countdown timer hits zero',
      'Pay half now and message them on WhatsApp for tracking',
      'Close the site—extreme discounts, forced prepaid UPI, fake urgency timers, and missing business details are hallmark shopping scam indicators',
      'Enter your debit card details since cards are automatically insured everywhere',
    ],
    correctIndex: 2,
    explanation:
      'Unrealistic prices combined with artificial countdown timers and no Cash on Delivery or verifiable company registration strongly signal a fake storefront.',
  },
];

export const ARENA_QUESTIONS: ArenaQuestion[] = [
  {
    id: 'aq-1',
    mode: 'Identify the Scam',
    topic: 'UPI Fraud',
    difficulty: 'Beginner',
    dimension: 'recognition',
    prompt: 'Identify the fraud tactic being used in this marketplace message:',
    scenario:
      '"I am an Army officer posted near your city and want to buy your sofa immediately. My accounts team sent a ₹10 test QR code—scan it and enter PIN to receive ₹18,000 advance."',
    options: [
      'Legitimate Military Welfare Transfer',
      'QR-to-Receive & Impersonation UPI Scam',
      'Standard Bank NEFT Verification',
      'Cashback Loyalty Promotion',
    ],
    correctIndex: 1,
    explanation:
      'Scammers frequently impersonate armed forces personnel to build instant trust, then trick sellers into scanning a pay QR or approving a Collect Request.',
    safetyTip: 'Never scan a QR code or enter a UPI PIN to receive money.',
    xpReward: 25,
  },
  {
    id: 'aq-2',
    mode: 'Spot the Red Flags',
    topic: 'Phishing',
    difficulty: 'Beginner',
    dimension: 'recognition',
    prompt: 'Which combination of clues confirms this SMS is phishing?',
    scenario:
      '"Dear Customer, Your Electricity power will disconnect tonight 9:30 PM because last month bill not updated. Call immediately 98XXXXXX12 or click http://ebill-pay-fast.xyz"',
    options: [
      'Polite greeting and mention of electricity',
      'Unencrypted HTTP link, generic .xyz domain, extreme overnight threat, and personal mobile number',
      'Mentioning a specific time of day',
      'Using the word "Customer" instead of "User"',
    ],
    correctIndex: 1,
    explanation:
      'Electricity boards do not disconnect power via random personal mobile numbers or unofficial .xyz HTTP links. Always verify bills directly inside your official utility app.',
    safetyTip: 'Check utility bills only through your verified provider app or BBPS portal.',
    xpReward: 25,
  },
  {
    id: 'aq-3',
    mode: 'Myth vs Fact',
    topic: 'Phishing',
    difficulty: 'Beginner',
    dimension: 'knowledge',
    prompt: 'Myth or Fact: "If a website address begins with https:// and shows a padlock icon, the website is guaranteed to be genuine and safe."',
    scenario:
      'You receive a link to https://hdfc-reward-points-redeem.top and notice the browser padlock icon.',
    options: [
      'Fact — Only verified banks can obtain HTTPS certificates',
      'Myth — HTTPS only encrypts traffic in transit; phishing sites routinely get free HTTPS certificates too',
      'Fact — Browsers block every fake website that uses HTTPS',
      'Myth — Only http:// websites are used by real banks',
    ],
    correctIndex: 1,
    explanation:
      'The padlock only means your connection to that server is encrypted—it does NOT verify who owns the domain. Phishers easily get free SSL certificates for lookalike domains.',
    safetyTip: 'Verify the exact root domain spelling, not just the padlock icon.',
    xpReward: 25,
  },
  {
    id: 'aq-4',
    mode: 'Match Attack to Technique',
    topic: 'Social Engineering',
    difficulty: 'Intermediate',
    dimension: 'knowledge',
    prompt: 'Match this scam call script to its primary manipulation technique:',
    scenario:
      '"This is Cyber Crime Inspector Sharma. A parcel in your name with illegal items was seized at customs. Stay on video call for Digital Arrest and transfer ₹50,000 for verification or police will arrive in 20 minutes."',
    options: [
      'Credential Stuffing',
      'Authority Impersonation + Fear & Isolation ("Digital Arrest" Scam)',
      'SQL Injection',
      'DNS Cache Poisoning',
    ],
    correctIndex: 1,
    explanation:
      'Indian law enforcement NEVER conducts "Digital Arrests" over Skype/WhatsApp video calls or demands verification transfers. Scammers weaponize fear and fake authority to stop victims from consulting family.',
    safetyTip: 'Disconnect immediately and report impersonation calls at cybercrime.gov.in or 1930.',
    xpReward: 35,
  },
  {
    id: 'aq-5',
    mode: 'Scenario Challenge',
    topic: 'Safe Online Behaviour',
    difficulty: 'Beginner',
    dimension: 'decision',
    prompt: 'A recruiter on Telegram offers ₹3,500/day for liking YouTube videos, pays ₹150 once, and then asks for a ₹5,000 "prepaid VIP task deposit" to unlock ₹12,000.',
    scenario: 'Your friend says "They actually paid me ₹150 first, so it must be real!" What is your best response?',
    options: [
      'Invest ₹5,000 since they already proved they pay ₹150',
      'Explain that small initial payouts are classic "Task Scam" bait—stop immediately, never deposit money, and block the group',
      'Share your PAN card first to see if the company is registered',
      'Pay ₹5,000 using a different bank account for safety',
    ],
    correctIndex: 1,
    explanation:
      'Part-time task scams deliberately send ₹100–₹300 initially to build trust before trapping victims in escalating "prepaid deposit" tiers where withdrawals are permanently frozen.',
    safetyTip: 'Legitimate employers never ask candidates to deposit money to earn wages.',
    xpReward: 30,
  },
  {
    id: 'aq-6',
    mode: 'Spot the Red Flags',
    topic: 'Privacy & Permissions',
    difficulty: 'Intermediate',
    dimension: 'recognition',
    prompt: 'Why is installing a remote-access app like AnyDesk or TeamViewer during a customer-care call extremely dangerous?',
    scenario:
      'You searched Google for a courier helpline number. The agent asks you to install a screen-sharing support app and read out the 9-digit code so they can "process your ₹149 refund."',
    options: [
      'It consumes too much mobile data',
      'It gives the scammer live visibility/control over your phone screen, banking apps, and incoming OTP notifications',
      'It only works on Wi-Fi networks',
      'It deletes your phone contacts automatically',
    ],
    correctIndex: 1,
    explanation:
      'Fake customer care numbers planted on search results often instruct victims to install screen-sharing tools so attackers can watch PIN entries or read OTPs straight off the notification shade.',
    safetyTip: 'Never install screen-sharing apps for bank, UPI, or courier customer support.',
    xpReward: 35,
  },
  {
    id: 'aq-7',
    mode: 'Myth vs Fact',
    topic: 'UPI Fraud',
    difficulty: 'Beginner',
    dimension: 'knowledge',
    prompt: 'Myth or Fact: "Sharing your UPI ID (like name@okbank) alone allows someone to withdraw money from your bank without your approval."',
    scenario: 'A client asks for your UPI ID to send a freelance invoice payment.',
    options: [
      'Fact — Anyone with your UPI ID can immediately drain your account',
      'Myth — A UPI ID alone is like an email address for receiving funds; money only leaves if YOU approve a collect request and enter your UPI PIN',
      'Fact — Sharing a UPI ID reveals your 4-digit ATM PIN',
      'Myth — You must share both UPI ID and UPI PIN so payments clear faster',
    ],
    correctIndex: 1,
    explanation:
      'Knowing your UPI ID lets someone send you money OR send a Collect Request—but a Collect Request CANNOT debit your account unless you tap Pay and enter your secret UPI PIN.',
    safetyTip: 'Treat incoming Collect Requests from strangers with suspicion and always click Decline.',
    xpReward: 25,
  },
  {
    id: 'aq-8',
    mode: 'Identify the Scam',
    topic: 'Phishing',
    difficulty: 'Intermediate',
    dimension: 'recognition',
    prompt: 'A file named "Wedding_Invitation.apk" arrives on WhatsApp from a relative whose account looks unusual. What attack is this?',
    scenario:
      'Message: "Welcome! Please install this digital wedding card app to see venue details."',
    options: [
      'Standard PDF e-card',
      'Android Malware / Banking Trojan sideloading scam via hijacked WhatsApp account',
      'Safe Google Maps shortcut',
      'Normal WhatsApp sticker pack',
    ],
    correctIndex: 1,
    explanation:
      'Wedding invitation or traffic challan `.apk` files install spyware/banking trojans that steal SMS OTPs and hijack the victim’s WhatsApp to forward the same file to all their contacts.',
    safetyTip: 'Never install `.apk` files sent over WhatsApp or SMS—real invitations are images or PDFs.',
    xpReward: 35,
  },
  {
    id: 'aq-9',
    mode: 'Match Attack to Technique',
    topic: 'Password Security',
    difficulty: 'Intermediate',
    dimension: 'knowledge',
    prompt: 'Attackers take email/password pairs leaked from an old gaming forum and test them automatically on banking and email websites. What is this called?',
    scenario: 'Your email account was breached even though the email provider itself was never hacked.',
    options: [
      'Credential Stuffing',
      'Ransomware Encryption',
      'SIM Swapping',
      'Bluejacking',
    ],
    correctIndex: 0,
    explanation:
      'Credential stuffing exploits password reuse across websites. If you reuse the same password on multiple sites, one minor breach compromises your important accounts.',
    safetyTip: 'Use a unique password for every important account and enable app-based 2FA.',
    xpReward: 35,
  },
  {
    id: 'aq-10',
    mode: 'Scenario Challenge',
    topic: 'Social Engineering',
    difficulty: 'Intermediate',
    dimension: 'decision',
    prompt: 'A WhatsApp message from an unknown number displays your boss’s profile photo and says: "In a board meeting, cannot talk. Buy 5 Amazon gift cards worth ₹5,000 each urgently and send codes. Will reimburse tonight."',
    scenario: 'The tone feels unusually urgent and asks you not to call.',
    options: [
      'Buy the gift cards right away to impress your manager',
      'Reply on WhatsApp asking if it is really them',
      'Verify via an independent trusted channel (call their known office number or Slack/Teams) before spending anything',
      'Buy just 1 gift card first as a test',
    ],
    correctIndex: 2,
    explanation:
      'CEO/Boss impersonation scams scrape public profile photos from LinkedIn/WhatsApp and forbid voice calls to prevent verification. Always verify out-of-band.',
    safetyTip: 'Never send gift card codes or emergency transfers based solely on a text from a new number.',
    xpReward: 35,
  },
  {
    id: 'aq-11',
    mode: 'Spot the Red Flags',
    topic: 'Safe Online Behaviour',
    difficulty: 'Intermediate',
    dimension: 'recognition',
    prompt: 'Which set of details signals a fake job offer letter?',
    scenario:
      'Offer sent from hr-tcs-careers@gmail.com after a 5-minute WhatsApp chat; promises ₹95,000/month WFH; requires ₹4,200 "refundable laptop security deposit" via personal UPI.',
    options: [
      'Work-from-home option and monthly salary',
      'Free Gmail address impersonating a major enterprise, no real interview, and upfront security deposit via personal UPI',
      'PDF attachment format',
      'Listing a joining date two weeks away',
    ],
    correctIndex: 1,
    explanation:
      'Major companies send offers from official corporate domains, conduct structured interviews, and NEVER charge candidates laptop or registration deposits.',
    safetyTip: 'Cross-check job offers directly on the company’s official careers portal.',
    xpReward: 35,
  },
  {
    id: 'aq-12',
    mode: 'Myth vs Fact',
    topic: 'Password Security',
    difficulty: 'Advanced',
    dimension: 'knowledge',
    prompt: 'Myth or Fact: "A 18-character random passphrase like \'mango-cobalt-river-lantern\' is generally harder to brute-force than an 8-character password like \'P@ssw0rd\'."',
    scenario: 'Comparing password length vs short predictable complexity.',
    options: [
      'Myth — Short passwords with symbols are always stronger than long passphrases',
      'Fact — Length increases search space exponentially, while common substitutions like @ for a are checked first by cracking tools',
      'Myth — Passwords over 12 characters are ignored by login systems',
      'Fact — Only because hackers cannot type hyphens',
    ],
    correctIndex: 1,
    explanation:
      'Cracking dictionaries immediately test common patterns like P@ssw0rd or Name@123. Length (16+ characters of unrelated words) dramatically increases entropy.',
    safetyTip: 'Favor long, unique passphrases (4+ random words) stored in a trusted password manager.',
    xpReward: 45,
  },
  {
    id: 'aq-13',
    mode: 'Match Attack to Technique',
    topic: 'Phishing',
    difficulty: 'Advanced',
    dimension: 'recognition',
    prompt: 'An attacker registers "paypa1-support.com" (using digit 1 instead of letter l) or swaps Latin letters for visually identical Cyrillic characters. What is this technique?',
    scenario: 'The link looks almost identical to a legitimate brand at a quick glance on mobile.',
    options: [
      'Typosquatting / Homograph Spoofing',
      'Man-in-the-Browser Cookie Clearing',
      'DDoS Amplification',
      'Port Scanning',
    ],
    correctIndex: 0,
    explanation:
      'Typosquatting and IDN homograph attacks exploit fast reading on small mobile screens by substituting lookalike characters (0/O, 1/l, rn/m).',
    safetyTip: 'Use bookmarks or official mobile apps instead of clicking links in emails or texts.',
    xpReward: 45,
  },
  {
    id: 'aq-14',
    mode: 'Scenario Challenge',
    topic: 'Privacy & Permissions',
    difficulty: 'Advanced',
    dimension: 'decision',
    prompt: 'You are working from an airport lounge using open public Wi-Fi ("Free_Airport_WiFi_5G") with no password. You need to transfer ₹40,000 via net banking.',
    scenario: 'Your mobile carrier 5G hotspot is available on your phone.',
    options: [
      'Complete the bank transfer on the open airport Wi-Fi quickly',
      'Switch to your mobile data / personal hotspot (or trusted VPN) for financial transactions instead of open public Wi-Fi',
      'Turn off HTTPS so the page loads faster',
      'Save your banking password in the browser to avoid typing it',
    ],
    correctIndex: 1,
    explanation:
      'Evil-twin hotspots at airports and cafés mimic legitimate Wi-Fi names to intercept or redirect traffic to captive-portal phishing pages. Mobile data is far safer for banking.',
    safetyTip: 'Avoid banking or entering sensitive passwords on unencrypted public Wi-Fi networks.',
    xpReward: 45,
  },
  {
    id: 'aq-15',
    mode: 'Identify the Scam',
    topic: 'UPI Fraud',
    difficulty: 'Advanced',
    dimension: 'decision',
    prompt: 'You receive an SMS saying "Rs. 15,000 credited to your A/c" from a normal 10-digit mobile number (not your bank short code). Seconds later, someone calls crying that they sent money by mistake and begs you to UPI it back immediately.',
    scenario: 'You have not opened your official bank app yet.',
    options: [
      'Send ₹15,000 back immediately to help them',
      'Fake Credit SMS ("Wrong Transfer") Scam — check your actual bank balance inside your official bank/UPI app first; do NOT trust a screenshot or 10-digit SMS',
      'Ask them to send a QR code so you can refund cleanly',
      'Send back ₹7,500 now and the rest tomorrow',
    ],
    correctIndex: 1,
    explanation:
      'Scammers send fabricated credit SMS templates from regular mobile numbers hoping victims refund real money without checking their actual bank statement.',
    safetyTip: 'Always verify credits directly in your official bank statement before taking action.',
    xpReward: 45,
  },
  {
    id: 'aq-16',
    mode: 'Scenario Challenge',
    topic: 'Safe Online Behaviour',
    difficulty: 'Advanced',
    dimension: 'decision',
    prompt: 'You realize you accidentally shared a banking OTP and ₹22,000 was debited 4 minutes ago. What is the highest-impact immediate sequence?',
    scenario: 'Every minute matters in freezing funds before scammers layer them across mule accounts.',
    options: [
      'Wait 24 hours to see if the transaction auto-reverses',
      'Search Google for a bank helpline number and call the top ad',
      'Immediately call 1930 (National Cybercrime Helpline) / file on cybercrime.gov.in, freeze your card/UPI via your official bank app, and preserve screenshots + UTR/transaction ID',
      'Delete the scam SMS and uninstall your UPI app',
    ],
    correctIndex: 2,
    explanation:
      'Reporting within the Golden Hour via 1930 / cybercrime.gov.in allows the Indian Cyber Crime Coordination Centre (I4C) to place a lien on recipient accounts before funds are withdrawn.',
    safetyTip: 'Preserve SMS logs, UTR numbers, and screenshots—never delete fraud evidence.',
    xpReward: 45,
  },
];

export function getDailyChallengeQuestion(): ArenaQuestion {
  const today = new Date().toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < today.length; i++) {
    hash = (hash * 31 + today.charCodeAt(i)) % 100000;
  }
  return ARENA_QUESTIONS[hash % ARENA_QUESTIONS.length];
}

export interface SampleLeaderboardEntry {
  id: string;
  name: string;
  city: string;
  xp: number;
  streakDays: number;
  isSample: true;
}

export const SAMPLE_LEADERBOARD: SampleLeaderboardEntry[] = [
  { id: 'lb-1', name: 'Aarav M.', city: 'Pune', xp: 640, streakDays: 9, isSample: true },
  { id: 'lb-2', name: 'Diya K.', city: 'Bengaluru', xp: 490, streakDays: 7, isSample: true },
  { id: 'lb-3', name: 'Kabir S.', city: 'Jaipur', xp: 345, streakDays: 5, isSample: true },
  { id: 'lb-4', name: 'Meera P.', city: 'Kochi', xp: 210, streakDays: 4, isSample: true },
  { id: 'lb-5', name: 'Rohan V.', city: 'Indore', xp: 115, streakDays: 2, isSample: true },
];
