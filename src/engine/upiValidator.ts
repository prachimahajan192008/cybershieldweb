import { UpiCommunityEntry } from '../types';

export interface UpiCheckResult {
  upiId: string;
  formatValid: boolean;
  username: string;
  handle: string;
  pspProvider: string;
  knownHandle: boolean;
  riskFlags: string[];
  communityMatches: UpiCommunityEntry[];
  overallStatus: 'Invalid Format' | 'No Community Flags' | 'User-Submitted Caution' | 'Moderator-Reviewed Warning';
  disclaimer: string;
}

const KNOWN_UPI_HANDLES: Record<string, string> = {
  okaxis: 'Google Pay (Axis Bank)',
  okicici: 'Google Pay (ICICI Bank)',
  oksbi: 'Google Pay (SBI)',
  okhdfcbank: 'Google Pay (HDFC Bank)',
  ybl: 'PhonePe (Yes Bank)',
  ibl: 'PhonePe (ICICI Bank)',
  axl: 'PhonePe (Axis Bank)',
  paytm: 'Paytm Payments / Partner Bank',
  ptyes: 'Paytm (Yes Bank)',
  ptsbi: 'Paytm (SBI)',
  upi: 'BHIM UPI',
  icici: 'ICICI iMobile',
  sbi: 'SBI YONO',
  hdfcbank: 'HDFC Bank',
};

const SUSPICIOUS_USERNAME_KEYWORDS = [
  'kyc',
  'refund',
  'cashback',
  'helpline',
  'support',
  'customer',
  'care',
  'verify',
  'prize',
  'lottery',
  'customs',
  'police',
];

export function maskUpiId(upiId: string): string {
  const [user, handle] = upiId.split('@');
  if (!user || !handle) return upiId;
  if (user.length <= 3) return `${user[0]}***@${handle}`;
  return `${user.slice(0, 3)}***${user.slice(-1)}@${handle}`;
}

export function evaluateUpiId(
  rawInput: string,
  communityEntries: UpiCommunityEntry[]
): UpiCheckResult {
  const upiId = rawInput.trim().toLowerCase();
  const formatRegex = /^[a-z0-9._-]{2,64}@[a-z0-9]{2,32}$/i;
  const formatValid = formatRegex.test(upiId);

  if (!formatValid) {
    return {
      upiId,
      formatValid: false,
      username: '',
      handle: '',
      pspProvider: 'Unknown',
      knownHandle: false,
      riskFlags: ['Does not match standard UPI VPA format (username@bankhandle).'],
      communityMatches: [],
      overallStatus: 'Invalid Format',
      disclaimer:
        'Syntax check only. Valid UPI format never guarantees beneficiary identity or account existence.',
    };
  }

  const [username, handle] = upiId.split('@');
  const pspProvider = KNOWN_UPI_HANDLES[handle] ?? 'Unlisted / Custom PSP Handle';
  const knownHandle = Boolean(KNOWN_UPI_HANDLES[handle]);

  const riskFlags: string[] = [];
  if (!knownHandle) {
    riskFlags.push(`Handle "@${handle}" is not on the common major consumer PSP list — verify the merchant independently.`);
  }

  const matchedKeywords = SUSPICIOUS_USERNAME_KEYWORDS.filter((kw) => username.includes(kw));
  if (matchedKeywords.length > 0) {
    riskFlags.push(
      `Username contains frequently abused impersonation term(s): ${matchedKeywords.join(', ')}. Official banks and helplines do not collect funds via support UPI IDs.`
    );
  }

  const communityMatches = communityEntries.filter(
    (entry) => entry.upiId.toLowerCase() === upiId
  );

  let overallStatus: UpiCheckResult['overallStatus'] = 'No Community Flags';
  if (
    communityMatches.some(
      (m) => m.verificationTier === 'moderator_reviewed' || m.verificationTier === 'officially_verified'
    )
  ) {
    overallStatus = 'Moderator-Reviewed Warning';
  } else if (communityMatches.length > 0 || matchedKeywords.length > 0) {
    overallStatus = 'User-Submitted Caution';
  }

  return {
    upiId,
    formatValid: true,
    username,
    handle,
    pspProvider,
    knownHandle,
    riskFlags,
    communityMatches,
    overallStatus,
    disclaimer:
      'Live beneficiary name verification requires an authorized NPCI/PSP bank integration (unavailable in local simulation mode). A single unverified community report never automatically proves fraud.',
  };
}
