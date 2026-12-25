import {
  AutomatedScanResult,
  AutomatedVerdict,
  ContentType,
  DomainVerificationInfo,
  FraudCategory,
  TriggeredRule,
} from '../types';

interface RuleDefinition {
  id: string;
  name: string;
  category: TriggeredRule['category'];
  weight: number;
  severity: TriggeredRule['severity'];
  patterns: RegExp[];
  explanation: string;
  falsePositiveCaveat: string;
}

/**
 * Restricted official government & public-institution TLDs.
 * Only genuine government registries can issue these exact root endings.
 */
const OFFICIAL_GOV_SUFFIXES = [
  '.gov.in',
  '.nic.in',
  '.res.in',
  '.mil.in',
  '.gov',
  '.mil',
  '.gov.uk',
  '.gov.au',
  '.gc.ca',
  '.gov.sg',
  '.gouv.fr',
  '.gov.jp',
  '.gov.za',
];

const OFFICIAL_EDU_SUFFIXES = ['.ac.in', '.edu.in', '.edu', '.ac.uk'];

/**
 * Verified official Indian & global banking, payment, public utility, and major platform root domains.
 */
const VERIFIED_TRUSTED_ROOT_DOMAINS = new Set<string>([
  // Indian Public & Gov Portals (non-.gov.in official domains)
  'mygov.in',
  'irctc.co.in',
  'rbi.org.in',
  'npci.org.in',
  'bhimupi.org.in',
  'sebi.gov.in',
  'isc.org.in',
  'cert-in.org.in',
  // Official Indian Banks
  'sbi.co.in',
  'onlinesbi.sbi',
  'bank.sbi',
  'hdfcbank.com',
  'icicibank.com',
  'axisbank.com',
  'kotak.com',
  'pnbindia.in',
  'bankofbaroda.in',
  'canarabank.com',
  'unionbankofindia.co.in',
  'indusind.com',
  'yesbank.in',
  'idfcfirstbank.com',
  // Official UPI / Payments / E-Commerce / Platforms
  'paytm.com',
  'phonepe.com',
  'razorpay.com',
  'amazon.in',
  'amazon.com',
  'flipkart.com',
  'google.com',
  'google.co.in',
  'apple.com',
  'microsoft.com',
  'github.com',
  'wikipedia.org',
  'whatsapp.com',
  'youtube.com',
  'linkedin.com',
  'paypal.com',
  'fedex.com',
  'dhl.com',
]);

/**
 * High-risk disposable or frequently abused TLDs.
 */
const HIGH_RISK_TLDS = new Set<string>([
  'xyz',
  'top',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'click',
  'buzz',
  'work',
  'icu',
  'vip',
  'shop',
  'online',
  'site',
  'live',
  'pw',
  'cc',
  'loan',
  'win',
  'bid',
  'club',
  'space',
  'website',
  'info',
  'fun',
  'cfd',
  'sbs',
]);

/**
 * Brand and government keywords that attackers embed in fake hostnames.
 */
const IMPERSONATED_BRAND_TOKENS: Array<{ token: string; officialRoots: string[] }> = [
  { token: 'incometax', officialRoots: ['incometax.gov.in', 'incometaxindia.gov.in'] },
  { token: 'uidai', officialRoots: ['uidai.gov.in'] },
  { token: 'aadhaar', officialRoots: ['uidai.gov.in'] },
  { token: 'aadhar', officialRoots: ['uidai.gov.in'] },
  { token: 'parivahan', officialRoots: ['parivahan.gov.in'] },
  { token: 'digilocker', officialRoots: ['digilocker.gov.in'] },
  { token: 'cybercrime', officialRoots: ['cybercrime.gov.in'] },
  { token: 'epfo', officialRoots: ['epfindia.gov.in'] },
  { token: 'pmkisan', officialRoots: ['pmkisan.gov.in'] },
  { token: 'mygov', officialRoots: ['mygov.in'] },
  { token: 'indiapost', officialRoots: ['indiapost.gov.in'] },
  { token: 'irctc', officialRoots: ['irctc.co.in'] },
  { token: 'rbi', officialRoots: ['rbi.org.in'] },
  { token: 'npci', officialRoots: ['npci.org.in'] },
  { token: 'bhimupi', officialRoots: ['bhimupi.org.in'] },
  { token: 'onlinesbi', officialRoots: ['onlinesbi.sbi', 'sbi.co.in'] },
  { token: 'sbi', officialRoots: ['sbi.co.in', 'onlinesbi.sbi', 'bank.sbi'] },
  { token: 'yono', officialRoots: ['sbi.co.in', 'onlinesbi.sbi', 'bank.sbi'] },
  { token: 'hdfc', officialRoots: ['hdfcbank.com'] },
  { token: 'icici', officialRoots: ['icicibank.com'] },
  { token: 'axisbank', officialRoots: ['axisbank.com'] },
  { token: 'kotak', officialRoots: ['kotak.com'] },
  { token: 'paytm', officialRoots: ['paytm.com'] },
  { token: 'phonepe', officialRoots: ['phonepe.com'] },
  { token: 'gpay', officialRoots: ['google.com'] },
  { token: 'googlepay', officialRoots: ['google.com'] },
  { token: 'amazon', officialRoots: ['amazon.in', 'amazon.com'] },
  { token: 'flipkart', officialRoots: ['flipkart.com'] },
  { token: 'paypal', officialRoots: ['paypal.com'] },
  { token: 'google', officialRoots: ['google.com', 'google.co.in'] },
  { token: 'microsoft', officialRoots: ['microsoft.com'] },
  { token: 'apple', officialRoots: ['apple.com'] },
  { token: 'whatsapp', officialRoots: ['whatsapp.com'] },
  { token: 'fedex', officialRoots: ['fedex.com'] },
  { token: 'dhl', officialRoots: ['dhl.com'] },
];

const SUSPICIOUS_HOST_WORDS = [
  'kyc',
  'verify',
  'verif',
  'login',
  'signin',
  'secure',
  'update',
  'refund',
  'claim',
  'reward',
  'prize',
  'cashback',
  'bonus',
  'free',
  'lucky',
  'lottery',
  'helpline',
  'support',
  'fake',
  'scam',
  'phish',
  'blocked',
  'suspend',
  'alert',
  'wallet',
  'upi',
  'bonus',
  'gift',
  'offer',
  'deal',
  'gov-in',
  'govin',
  'nic-in',
  'govt',
];

const TYPOSQUAT_PATTERNS = [
  /g0v/i,
  /sb1/i,
  /paypa1/i,
  /g00gle/i,
  /amaz0n|amz0n/i,
  /f1ipkart|fl1pkart/i,
  /icic1/i,
  /hdfcbnk|hdfc-bank/i,
  /paytrm|paytmm/i,
  /phonepay|ph0nepe/i,
  /incometax-gov|gov-in/i,
  /xn--/i, // Punycode IDN homograph
];

const TWO_PART_PUBLIC_SUFFIXES = new Set<string>([
  'co.in',
  'gov.in',
  'nic.in',
  'ac.in',
  'edu.in',
  'org.in',
  'net.in',
  'res.in',
  'mil.in',
  'co.uk',
  'gov.uk',
  'ac.uk',
  'org.uk',
  'com.au',
  'gov.au',
  'gc.ca',
  'gov.sg',
  'co.jp',
  'gov.jp',
]);

export function getRootDomain(hostname: string): string {
  const clean = hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
  const parts = clean.split('.').filter(Boolean);
  if (parts.length <= 2) return clean;
  const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  if (TWO_PART_PUBLIC_SUFFIXES.has(lastTwo) && parts.length >= 3) {
    return `${parts[parts.length - 3]}.${lastTwo}`;
  }
  return lastTwo;
}

export function isOfficialGovernmentHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/\.$/, '');
  return OFFICIAL_GOV_SUFFIXES.some(
    (suffix) => lower.endsWith(suffix) && lower.length > suffix.length
  );
}

export function isOfficialEducationHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/\.$/, '');
  return OFFICIAL_EDU_SUFFIXES.some(
    (suffix) => lower.endsWith(suffix) && lower.length > suffix.length
  );
}

export function isVerifiedTrustedHost(hostname: string): boolean {
  const root = getRootDomain(hostname);
  return isOfficialGovernmentHost(hostname) || VERIFIED_TRUSTED_ROOT_DOMAINS.has(root);
}

export interface ExtractedUrlInfo {
  rawMatch: string;
  normalizedUrl: string;
  hostname: string;
  rootDomain: string;
  tld: string;
  protocol: 'https' | 'http' | 'none';
  isStandaloneUrl: boolean;
}

export function extractPrimaryUrl(
  rawContent: string,
  contentType: ContentType
): ExtractedUrlInfo | null {
  const text = rawContent.trim();
  if (!text) return null;

  // 1. Check for explicit http(s):// URL
  const fullUrlMatch = text.match(/https?:\/\/[^\s<>"{}|\\^`[\]]+/i);
  // 2. Check for bare domain (especially when user pastes "cybercrime.gov.in" or "sbi-kyc.com")
  const bareDomainMatch = !fullUrlMatch
    ? text.match(
        /\b(?:www\.)?(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,15}(?:\/[^\s]*)?\b/i
      )
    : null;

  // Ignore email addresses like user@domain.com when scanning prose unless contentType === 'url'
  const candidate = fullUrlMatch
    ? fullUrlMatch[0]
    : bareDomainMatch && !text.includes(`@${bareDomainMatch[0]}`)
      ? bareDomainMatch[0]
      : null;

  if (!candidate) return null;

  const cleanedCandidate = candidate.replace(/[.,);!?]+$/, '');
  const hasExplicitProtocol = /^https?:\/\//i.test(cleanedCandidate);
  const protocol: 'https' | 'http' | 'none' = /^https:\/\//i.test(cleanedCandidate)
    ? 'https'
    : /^http:\/\//i.test(cleanedCandidate)
      ? 'http'
      : 'none';

  const normalizedUrl = hasExplicitProtocol
    ? cleanedCandidate
    : `https://${cleanedCandidate}`;

  try {
    const parsed = new URL(normalizedUrl);
    const hostname = parsed.hostname.toLowerCase();
    if (!hostname.includes('.')) return null;

    const rootDomain = getRootDomain(hostname);
    const tld = hostname.split('.').pop() ?? '';
    const isStandaloneUrl =
      contentType === 'url' ||
      text.replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase() ===
        cleanedCandidate.replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();

    return {
      rawMatch: cleanedCandidate,
      normalizedUrl,
      hostname,
      rootDomain,
      tld,
      protocol,
      isStandaloneUrl,
    };
  } catch {
    return null;
  }
}

export const TRANSPARENT_JS_RULES: RuleDefinition[] = [
  {
    id: 'RULE_URGENCY_PRESSURE',
    name: 'Urgency & Account Suspension Language',
    category: 'Social Engineering',
    weight: 22,
    severity: 'medium',
    patterns: [
      /\burgent(?:ly)?\b/i,
      /\bimmediately\b/i,
      /\bwithin\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)\b/i,
      /\baccount\s+(?:will\s+be\s+)?(?:blocked|suspended|frozen|deactivated|closed)\b/i,
      /\baction\s+required\b/i,
      /\bavoid\s+suspension\b/i,
      /\bexpir(?:es|ing)\s+(?:today|soon|within)\b/i,
    ],
    explanation:
      'Pressuring users with tight deadlines or threats of account suspension is a classic social-engineering tactic meant to bypass careful verification.',
    falsePositiveCaveat:
      'Legitimate university IT password-rotation notices, genuine bank pre-debit reminders, and real billing alerts also use deadline and suspension language.',
  },
  {
    id: 'RULE_CREDENTIAL_HARVEST',
    name: 'Credential, KYC or OTP Request',
    category: 'Credential Theft',
    weight: 26,
    severity: 'high',
    patterns: [
      /\b(?:verify|update|complete)\s+(?:your\s+)?(?:kyc|account|identity|credentials?)\b/i,
      /\b(?:enter|share|confirm|send)\s+(?:your\s+)?(?:otp|pin|password|cvv|mpin)\b/i,
      /\breset\s+(?:your\s+)?(?:expiring\s+)?(?:campus\s+)?password\b/i,
      /\bkyc\s+(?:update|pending|expired|verification)\b/i,
    ],
    explanation:
      'Asking a user to verify KYC, reset passwords via a link, or share OTP/PIN values is a primary indicator of credential harvesting.',
    falsePositiveCaveat:
      'Authentic enterprise or campus IT helpdesks occasionally send password-expiry reminders pointing to official institutional portals.',
  },
  {
    id: 'RULE_DOMAIN_SPOOFING',
    name: 'Government or Brand Domain Impersonation',
    category: 'Link & Domain',
    weight: 48,
    severity: 'high',
    patterns: [],
    explanation:
      'This hostname includes an official government, bank, or brand name—or lookalike typosquatting—on an unofficial third-party domain.',
    falsePositiveCaveat:
      'Rare third-party community fansites or independent review blogs may include brand names in their URL, but they are never official portals.',
  },
  {
    id: 'RULE_SUSPICIOUS_DOMAIN_KEYWORDS',
    name: 'Suspicious Lure or Fake Keywords in Domain',
    category: 'Link & Domain',
    weight: 34,
    severity: 'high',
    patterns: [],
    explanation:
      'Unverified websites embedding words like kyc, verify, login, refund, claim, reward, free, fake, or govt directly inside the domain name are strongly associated with phishing storefronts.',
    falsePositiveCaveat:
      'Marketing microsites occasionally use promotional words in domains; confirm ownership via the parent company’s official website.',
  },
  {
    id: 'RULE_HIGH_RISK_TLD',
    name: 'High-Risk or Disposable Domain TLD',
    category: 'Link & Domain',
    weight: 32,
    severity: 'high',
    patterns: [
      /https?:\/\/[^\s]*\.(?:xyz|top|tk|ml|ga|cf|gq|click|buzz|work|icu|vip|shop|online|site|live|pw|cc|loan|win|bid)(?:\/|\b)/i,
      /\b[a-z0-9-]+\.(?:xyz|top|tk|ml|click|buzz|shop|online|site)\b/i,
    ],
    explanation:
      'Low-cost or disposable top-level domains (.xyz, .top, .tk, .click, .shop, .online) are heavily abused for temporary phishing and fake shopping websites.',
    falsePositiveCaveat:
      'Some legitimate startups and indie stores use newer TLDs; always verify business registration and HTTPS identity independently.',
  },
  {
    id: 'RULE_INSECURE_HTTP',
    name: 'Unencrypted HTTP Link',
    category: 'Link & Domain',
    weight: 20,
    severity: 'medium',
    patterns: [/http:\/\/[^\s]+/i],
    explanation:
      'Legitimate banking, government, and institutional login portals enforce HTTPS encryption rather than plain HTTP.',
    falsePositiveCaveat:
      'Older internal intranet links or plain text examples sometimes omit the "s" in https://.',
  },
  {
    id: 'RULE_URL_SHORTENER',
    name: 'Obfuscated Shortened URL',
    category: 'Link & Domain',
    weight: 24,
    severity: 'medium',
    patterns: [
      /https?:\/\/(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|is\.gd|shorturl\.at)\/[^\s]+/i,
    ],
    explanation:
      'URL shorteners hide the actual destination domain, preventing recipients from inspecting whether the link belongs to an official organization.',
    falsePositiveCaveat:
      'Legitimate logistics carriers, event organizers, and SMS newsletters frequently use shortened links to fit character limits.',
  },
  {
    id: 'RULE_UPI_PIN_TRAP',
    name: 'UPI Collect / PIN-to-Receive Trap',
    category: 'Payment Fraud',
    weight: 36,
    severity: 'high',
    patterns: [
      /\b(?:approve|accept)\s+(?:the\s+)?(?:rs\.?|₹)?\s*\d*\s*upi\s+(?:collect|request)\b/i,
      /\benter\s+(?:your\s+)?upi\s+pin\s+to\s+(?:receive|claim|get|credit)\b/i,
      /\bscan\s+(?:this\s+)?qr\s+(?:code\s+)?to\s+receive\b/i,
      /\b(?:kyc|refund|cashback|helpline|support)[\w.-]*@[a-z]{2,}\b/i,
    ],
    explanation:
      'You NEVER need to enter a UPI PIN, scan a QR code, or approve a collect request to receive money—doing so debits your own account.',
    falsePositiveCaveat:
      'Educational warnings or scam awareness forwards that quote this pattern can also trigger the rule.',
  },
  {
    id: 'RULE_REWARD_LURE',
    name: 'Unrealistic Cashback, Lottery or Prize Lure',
    category: 'Social Engineering',
    weight: 22,
    severity: 'medium',
    patterns: [
      /\bcongratulations\b/i,
      /\b(?:won|winner|selected\s+for)\s+(?:rs\.?|₹|inr|\$)?\s*[\d,]+/i,
      /\bcashback\s+(?:reward|bonus|offer)\b/i,
      /\blottery|lucky\s+draw|claim\s+your\s+(?:prize|reward)\b/i,
    ],
    explanation:
      'Unsolicited prize, lottery, or large cashback announcements are commonly used to bait victims into paying advance processing fees or approving UPI debits.',
    falsePositiveCaveat:
      'Genuine loyalty promotions or merchant reward emails may contain cashback phrases—verify inside the official app instead of clicking links.',
  },
  {
    id: 'RULE_BRAND_IMPERSONATION',
    name: 'Financial Institution or Delivery Brand Mention',
    category: 'Credential Theft',
    weight: 14,
    severity: 'low',
    patterns: [
      /\b(?:sbi|yono|hdfc|icici|axis\s+bank|rbi|npci|income\s+tax|customs|fedex|dhl|india\s+post)\b/i,
    ],
    explanation:
      'Attackers frequently impersonate trusted banks, regulators, or courier services to manufacture instant authority.',
    falsePositiveCaveat:
      'Every legitimate bank transaction alert, RBI mandate notice, or real courier tracking SMS also names the institution.',
  },
  {
    id: 'RULE_EMBEDDED_ACTION_LINK',
    name: 'Embedded Unverified External Link',
    category: 'Link & Domain',
    weight: 18,
    severity: 'low',
    patterns: [/https?:\/\/[a-z0-9.-]+\.[a-z]{2,}(?:\/[^\s]*)?/i],
    explanation:
      'Messages combining an unverified external hyperlink with an instruction to act carry elevated phishing risk if the domain is not independently confirmed.',
    falsePositiveCaveat:
      'Official institutional portals (such as .edu, .gov.in, or verified bank domains) legitimately include direct HTTPS links in notifications.',
  },
  {
    id: 'RULE_FINANCIAL_AMOUNT',
    name: 'Financial Transaction / Fee Reference',
    category: 'Payment Fraud',
    weight: 14,
    severity: 'low',
    patterns: [/(?:rs\.?|₹|inr)\s*[\d,]+(?:\.\d{1,2})?/i, /\bauto-?debit|processing\s+fee|penalty\b/i],
    explanation:
      'Mentioning specific rupee amounts, penalties, or debits triggers emotional urgency and prompts hasty clicks.',
    falsePositiveCaveat:
      'Routine bank SMS alerts, SIP pre-debit notifications, and utility bills naturally state exact rupee amounts.',
  },
];

export function defangUrls(text: string): string {
  return text.replace(/https?:\/\//gi, (m) => m.replace('http', 'hxxp'));
}

function inferCategory(text: string, triggeredIds: Set<string>): FraudCategory {
  if (triggeredIds.has('RULE_UPI_PIN_TRAP') || /\bupi\b|@[a-z]{2,}/i.test(text)) {
    return 'UPI Fraud';
  }
  if (/\b(?:customer\s+care|helpline|support\s+number|call\s+\+?\d)\b/i.test(text)) {
    return 'Fake Customer Care';
  }
  if (
    triggeredIds.has('RULE_DOMAIN_SPOOFING') ||
    triggeredIds.has('RULE_SUSPICIOUS_DOMAIN_KEYWORDS') ||
    triggeredIds.has('RULE_HIGH_RISK_TLD')
  ) {
    return 'Phishing';
  }
  if (/\b(?:sbi|hdfc|icici|axis|yono|bank|auto-?debit|kyc)\b/i.test(text)) {
    return triggeredIds.has('RULE_EMBEDDED_ACTION_LINK') ? 'Phishing' : 'Banking Scam';
  }
  if (/\b(?:invest|trading|guaranteed\s+returns|crypto|profit)\b/i.test(text)) {
    return 'Investment Scam';
  }
  if (/\b(?:parcel|delivery|order|refund|courier)\b/i.test(text)) {
    return 'Online Shopping Fraud';
  }
  if (triggeredIds.has('RULE_EMBEDDED_ACTION_LINK') || triggeredIds.has('RULE_CREDENTIAL_HARVEST')) {
    return 'Phishing';
  }
  return 'Other';
}

export function analyzeContentWithRules(
  rawContent: string,
  contentType: ContentType
): AutomatedScanResult {
  const content = rawContent.trim();
  const triggeredRules: TriggeredRule[] = [];
  let rawScore = 0;

  const urlInfo = extractPrimaryUrl(content, contentType);
  let domainInfo: DomainVerificationInfo | null = null;

  const isGovHost = urlInfo ? isOfficialGovernmentHost(urlInfo.hostname) : false;
  const isVerifiedHost = urlInfo ? isVerifiedTrustedHost(urlInfo.hostname) : false;
  const isEduHost = urlInfo ? isOfficialEducationHost(urlInfo.hostname) : false;

  // Evaluate structural URL & Domain Authority checks
  let spoofMatches: string[] = [];
  let suspiciousHostMatches: string[] = [];
  let isIpHost = false;

  if (urlInfo) {
    const { hostname, rootDomain, tld, protocol, isStandaloneUrl } = urlInfo;

    isIpHost = /^\d{1,3}(?:\.\d{1,3}){3}$/.test(hostname);

    if (!isGovHost && !isVerifiedHost) {
      // Check brand or government impersonation in hostname
      for (const entry of IMPERSONATED_BRAND_TOKENS) {
        const tokenRegex = new RegExp(`(^|[-.])${entry.token}([-.]|$)|${entry.token}`, 'i');
        if (tokenRegex.test(hostname) && !entry.officialRoots.includes(rootDomain)) {
          spoofMatches.push(`"${entry.token}" on unofficial domain ${rootDomain}`);
        }
      }
      // Check fake gov-style strings in hostname (e.g. gov.in.scam.com or gov-india.com)
      if (/(?:^|[.-])gov(?:t|in|-in|\.in)?(?:[.-]|$)/i.test(hostname) && !isGovHost) {
        spoofMatches.push(`Government lookalike pattern on ${rootDomain}`);
      }
      // Check typosquatting / homograph / punycode
      for (const tp of TYPOSQUAT_PATTERNS) {
        const m = hostname.match(tp);
        if (m && m[0]) {
          spoofMatches.push(`Lookalike / typosquat "${m[0]}"`);
        }
      }
      if (isIpHost) {
        spoofMatches.push(`Raw IP address host (${hostname})`);
      }

      // Check suspicious lure keywords embedded inside the hostname
      for (const word of SUSPICIOUS_HOST_WORDS) {
        if (hostname.includes(word)) {
          suspiciousHostMatches.push(word);
        }
      }
      // Multiple hyphens or excessive subdomain nesting (e.g. a.b.c.d.com)
      const hyphenCount = (hostname.match(/-/g) || []).length;
      const dotCount = (hostname.match(/\./g) || []).length;
      if (hyphenCount >= 2) {
        suspiciousHostMatches.push(`${hyphenCount} hyphens in hostname`);
      }
      if (dotCount >= 3 && !isEduHost) {
        suspiciousHostMatches.push(`Deep subdomain nesting (${hostname})`);
      }
    }

    const authority: DomainVerificationInfo['authority'] = isGovHost
      ? 'official_government'
      : isVerifiedHost
        ? 'verified_trusted'
        : spoofMatches.length > 0
          ? 'spoofed_impersonation'
          : 'unverified_external';

    const authorityLabel =
      authority === 'official_government'
        ? `Verified Official Government Domain (${rootDomain})`
        : authority === 'verified_trusted'
          ? `Verified Official Platform (${rootDomain})`
          : authority === 'spoofed_impersonation'
            ? `Impersonation / Spoofed Domain (${rootDomain})`
            : `Unverified External Domain (${rootDomain})`;

    domainInfo = {
      extractedDomain: hostname,
      rootDomain,
      protocol,
      authority,
      authorityLabel,
      isStandaloneUrl,
    };

    // High-Risk TLD check works even on bare domains (without http://)
    if (!isGovHost && !isVerifiedHost && HIGH_RISK_TLDS.has(tld)) {
      const tldRule = TRANSPARENT_JS_RULES.find((r) => r.id === 'RULE_HIGH_RISK_TLD')!;
      triggeredRules.push({
        id: tldRule.id,
        name: tldRule.name,
        category: tldRule.category,
        weight: tldRule.weight,
        severity: tldRule.severity,
        matchedTerms: [`.${tld} (${hostname})`],
        explanation: tldRule.explanation,
        falsePositiveCaveat: tldRule.falsePositiveCaveat,
      });
      rawScore += tldRule.weight;
    }

    if (spoofMatches.length > 0) {
      const spoofRule = TRANSPARENT_JS_RULES.find((r) => r.id === 'RULE_DOMAIN_SPOOFING')!;
      triggeredRules.push({
        id: spoofRule.id,
        name: spoofRule.name,
        category: spoofRule.category,
        weight: spoofRule.weight,
        severity: spoofRule.severity,
        matchedTerms: Array.from(new Set(spoofMatches)).slice(0, 4),
        explanation: spoofRule.explanation,
        falsePositiveCaveat: spoofRule.falsePositiveCaveat,
      });
      rawScore += spoofRule.weight;
    }

    if (suspiciousHostMatches.length > 0) {
      const kwRule = TRANSPARENT_JS_RULES.find((r) => r.id === 'RULE_SUSPICIOUS_DOMAIN_KEYWORDS')!;
      triggeredRules.push({
        id: kwRule.id,
        name: kwRule.name,
        category: kwRule.category,
        weight: kwRule.weight,
        severity: kwRule.severity,
        matchedTerms: Array.from(new Set(suspiciousHostMatches)).slice(0, 5),
        explanation: kwRule.explanation,
        falsePositiveCaveat: kwRule.falsePositiveCaveat,
      });
      rawScore += kwRule.weight;
    }
  }

  // Run the standard pattern-based JS rules
  for (const rule of TRANSPARENT_JS_RULES) {
    if (
      rule.id === 'RULE_DOMAIN_SPOOFING' ||
      rule.id === 'RULE_SUSPICIOUS_DOMAIN_KEYWORDS' ||
      rule.id === 'RULE_HIGH_RISK_TLD'
    ) {
      continue; // Already evaluated with accurate hostname parsing above
    }

    // Never penalize a verified official government or trusted HTTPS/bare URL with generic "Embedded Link" or "Brand Mention"
    if (
      urlInfo &&
      (isGovHost || isVerifiedHost) &&
      (rule.id === 'RULE_EMBEDDED_ACTION_LINK' ||
        (urlInfo.isStandaloneUrl && rule.id === 'RULE_BRAND_IMPERSONATION'))
    ) {
      continue;
    }

    // If user is checking a standalone clean URL (contentType === 'url' or just a link) that is NOT verified,
    // handle unverified plain URLs cleanly below instead of treating any URL as an "embedded message link"
    if (urlInfo?.isStandaloneUrl && rule.id === 'RULE_EMBEDDED_ACTION_LINK') {
      continue;
    }

    const matchedTerms = new Set<string>();
    for (const regex of rule.patterns) {
      const match = content.match(regex);
      if (match && match[0]) {
        matchedTerms.add(match[0].trim());
      }
    }
    if (matchedTerms.size > 0) {
      triggeredRules.push({
        id: rule.id,
        name: rule.name,
        category: rule.category,
        weight: rule.weight,
        severity: rule.severity,
        matchedTerms: Array.from(matchedTerms),
        explanation: rule.explanation,
        falsePositiveCaveat: rule.falsePositiveCaveat,
      });
      rawScore += rule.weight;
    }
  }

  // If user pasted a standalone OFFICIAL government or verified trusted HTTPS/bare website (no scam prose),
  // guarantee a clean 0/100 Safe score unless it explicitly uses unencrypted http://
  if (
    urlInfo &&
    urlInfo.isStandaloneUrl &&
    (isGovHost || isVerifiedHost) &&
    urlInfo.protocol !== 'http'
  ) {
    rawScore = 0;
  }

  // If user pasted a standalone UNVERIFIED website that had zero other flags yet,
  // DO NOT claim it is 100% Safe before live verification — mark as Low Risk (25) pending live DNS/HTTPS verification
  if (
    urlInfo &&
    urlInfo.isStandaloneUrl &&
    !isGovHost &&
    !isVerifiedHost &&
    !isEduHost &&
    rawScore === 0
  ) {
    triggeredRules.push({
      id: 'RULE_UNVERIFIED_EXTERNAL_DOMAIN',
      name: 'Unverified External Website (Not on Official Registry)',
      category: 'Link & Domain',
      weight: 25,
      severity: 'low',
      matchedTerms: [urlInfo.rootDomain],
      explanation:
        'This domain is not a recognized government (.gov.in / .nic.in / .gov) or verified major banking/platform domain. Live DNS and HTTPS verification is required before trusting it with personal data or payments.',
      falsePositiveCaveat:
        'Many small businesses, blogs, and newer legitimate websites are not on official government/bank registries.',
    });
    rawScore += 25;
  }

  const score = Math.min(100, rawScore);
  const triggeredIds = new Set(triggeredRules.map((r) => r.id));

  let verdict: AutomatedVerdict = 'Safe';
  if (score >= 70) verdict = 'High Risk';
  else if (score >= 45) verdict = 'Suspicious';
  else if (score >= 20) verdict = 'Low Risk';

  const hasHardTechnicalIndicator =
    triggeredIds.has('RULE_HIGH_RISK_TLD') ||
    triggeredIds.has('RULE_UPI_PIN_TRAP') ||
    triggeredIds.has('RULE_INSECURE_HTTP') ||
    triggeredIds.has('RULE_DOMAIN_SPOOFING') ||
    triggeredIds.has('RULE_SUSPICIOUS_DOMAIN_KEYWORDS');

  const confidence: AutomatedScanResult['confidence'] =
    (isGovHost || isVerifiedHost) && score === 0
      ? 'High'
      : triggeredRules.length === 0
        ? 'Moderate'
        : hasHardTechnicalIndicator && score >= 60
          ? 'High'
          : triggeredRules.length >= 2
            ? 'Moderate'
            : 'Low';

  const hasTrustedDomainPattern =
    isGovHost || isVerifiedHost || isEduHost || /https:\/\/[a-z0-9.-]+\.(?:edu|gov\.in|ac\.in|org)\b/i.test(content);

  let falsePositiveRiskNote =
    'Automated domain & keyword rules inspect URL structure and message patterns. Run or view live DNS/HTTPS verification below to confirm whether an external website actually exists and has valid TLS.';

  if (urlInfo?.isStandaloneUrl && isGovHost && score === 0) {
    falsePositiveRiskNote = `Verified Official Government Domain (${urlInfo.rootDomain}): Restricted government domains (.gov.in, .nic.in, .gov) can only be registered by authorized government bodies. Always ensure the browser address bar shows exact HTTPS spelling.`;
  } else if (urlInfo?.isStandaloneUrl && isVerifiedHost && score === 0) {
    falsePositiveRiskNote = `Verified Official Domain (${urlInfo.rootDomain}): Matches CyberShield’s trusted registry of official banking, public utility, and platform root domains.`;
  } else if (hasTrustedDomainPattern && score >= 45) {
    falsePositiveRiskNote =
      'Caution: Possible False Positive. This message matched urgency/credential keywords, yet references an institutional HTTPS domain (.edu / .gov.in / .org). Manual review is strongly recommended before treating as confirmed fraud.';
  } else if (!hasHardTechnicalIndicator && score >= 45) {
    falsePositiveRiskNote =
      'Notice: This alert is driven primarily by linguistic urgency and financial keywords without a spoofed domain or UPI PIN trap. Genuine bank or IT notifications can trigger similar patterns—request manual review if you recognize the sender.';
  }

  let summary =
    triggeredRules.length === 0
      ? 'No suspicious patterns were matched in this content.'
      : `Matched ${triggeredRules.length} predefined JavaScript rule${triggeredRules.length === 1 ? '' : 's'} totaling a ${score}/100 automated risk score (${verdict}).`;

  if (urlInfo?.isStandaloneUrl && isGovHost && score === 0) {
    summary = `Official Government Website Verified (${urlInfo.rootDomain}) — 0/100 Risk (Safe).`;
  } else if (urlInfo?.isStandaloneUrl && isVerifiedHost && score === 0) {
    summary = `Verified Official Website (${urlInfo.rootDomain}) — 0/100 Risk (Safe).`;
  }

  const recommendedAction =
    verdict === 'High Risk'
      ? 'Do NOT open this link, enter passwords/OTPs, or approve any payment. Report the domain or verify through the official app/helpline (1930 for financial fraud).'
      : verdict === 'Suspicious'
        ? 'Pause before trusting this link or message. Independently verify the exact root domain through official channels. If you believe this is a legitimate institutional message, click "Request Manual Review".'
        : verdict === 'Low Risk'
          ? 'This website is unverified or has minor caution signals. Check the Live Website Verification panel below before entering any personal or payment details.'
          : isGovHost || isVerifiedHost
            ? 'Official domain verified. You may proceed safely—just ensure HTTPS is active in your browser address bar.'
            : 'No obvious rule indicators detected. Maintain standard digital hygiene when entering credentials or approving payments.';

  return {
    id: `SCAN-${Date.now().toString(36).toUpperCase()}`,
    contentType,
    content,
    score,
    verdict,
    confidence,
    inferredCategory: inferCategory(content, triggeredIds),
    triggeredRules,
    summary,
    recommendedAction,
    falsePositiveRiskNote,
    domainInfo,
    analyzedAt: new Date().toISOString(),
  };
}
