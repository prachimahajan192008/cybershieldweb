"""
Transparent deterministic scam-detection rule engine (Python port of src/engine/scamRules.ts).
Zero external dependencies — uses Python standard library (`re`, `urllib.parse`, `datetime`, `time`).
"""

from __future__ import annotations

import re
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any
from urllib.parse import urlparse


@dataclass(frozen=True)
class RuleDefinition:
    id: str
    name: str
    category: str
    weight: int
    severity: str
    patterns: tuple[re.Pattern[str], ...]
    explanation: str
    false_positive_caveat: str


OFFICIAL_GOV_SUFFIXES: tuple[str, ...] = (
    ".gov.in",
    ".nic.in",
    ".res.in",
    ".mil.in",
    ".gov",
    ".mil",
    ".gov.uk",
    ".gov.au",
    ".gc.ca",
    ".gov.sg",
    ".gouv.fr",
    ".gov.jp",
    ".gov.za",
)

OFFICIAL_EDU_SUFFIXES: tuple[str, ...] = (".ac.in", ".edu.in", ".edu", ".ac.uk")

VERIFIED_TRUSTED_ROOT_DOMAINS: frozenset[str] = frozenset(
    {
        "mygov.in",
        "irctc.co.in",
        "rbi.org.in",
        "npci.org.in",
        "bhimupi.org.in",
        "sebi.gov.in",
        "isc.org.in",
        "cert-in.org.in",
        "sbi.co.in",
        "onlinesbi.sbi",
        "bank.sbi",
        "hdfcbank.com",
        "icicibank.com",
        "axisbank.com",
        "kotak.com",
        "pnbindia.in",
        "bankofbaroda.in",
        "canarabank.com",
        "unionbankofindia.co.in",
        "indusind.com",
        "yesbank.in",
        "idfcfirstbank.com",
        "paytm.com",
        "phonepe.com",
        "razorpay.com",
        "amazon.in",
        "amazon.com",
        "flipkart.com",
        "google.com",
        "google.co.in",
        "apple.com",
        "microsoft.com",
        "github.com",
        "wikipedia.org",
        "whatsapp.com",
        "youtube.com",
        "linkedin.com",
        "paypal.com",
        "fedex.com",
        "dhl.com",
    }
)

HIGH_RISK_TLDS: frozenset[str] = frozenset(
    {
        "xyz",
        "top",
        "tk",
        "ml",
        "ga",
        "cf",
        "gq",
        "click",
        "buzz",
        "work",
        "icu",
        "vip",
        "shop",
        "online",
        "site",
        "live",
        "pw",
        "cc",
        "loan",
        "win",
        "bid",
        "club",
        "space",
        "website",
        "info",
        "fun",
        "cfd",
        "sbs",
    }
)

IMPERSONATED_BRAND_TOKENS: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("incometax", ("incometax.gov.in", "incometaxindia.gov.in")),
    ("uidai", ("uidai.gov.in",)),
    ("aadhaar", ("uidai.gov.in",)),
    ("aadhar", ("uidai.gov.in",)),
    ("parivahan", ("parivahan.gov.in",)),
    ("digilocker", ("digilocker.gov.in",)),
    ("cybercrime", ("cybercrime.gov.in",)),
    ("epfo", ("epfindia.gov.in",)),
    ("pmkisan", ("pmkisan.gov.in",)),
    ("mygov", ("mygov.in",)),
    ("indiapost", ("indiapost.gov.in",)),
    ("irctc", ("irctc.co.in",)),
    ("rbi", ("rbi.org.in",)),
    ("npci", ("npci.org.in",)),
    ("bhimupi", ("bhimupi.org.in",)),
    ("onlinesbi", ("onlinesbi.sbi", "sbi.co.in")),
    ("sbi", ("sbi.co.in", "onlinesbi.sbi", "bank.sbi")),
    ("yono", ("sbi.co.in", "onlinesbi.sbi", "bank.sbi")),
    ("hdfc", ("hdfcbank.com",)),
    ("icici", ("icicibank.com",)),
    ("axisbank", ("axisbank.com",)),
    ("kotak", ("kotak.com",)),
    ("paytm", ("paytm.com",)),
    ("phonepe", ("phonepe.com",)),
    ("gpay", ("google.com",)),
    ("googlepay", ("google.com",)),
    ("amazon", ("amazon.in", "amazon.com")),
    ("flipkart", ("flipkart.com",)),
    ("paypal", ("paypal.com",)),
    ("google", ("google.com", "google.co.in")),
    ("microsoft", ("microsoft.com",)),
    ("apple", ("apple.com",)),
    ("whatsapp", ("whatsapp.com",)),
    ("fedex", ("fedex.com",)),
    ("dhl", ("dhl.com",)),
)

SUSPICIOUS_HOST_WORDS: tuple[str, ...] = (
    "kyc",
    "verify",
    "verif",
    "login",
    "signin",
    "secure",
    "update",
    "refund",
    "claim",
    "reward",
    "prize",
    "cashback",
    "bonus",
    "free",
    "lucky",
    "lottery",
    "helpline",
    "support",
    "fake",
    "scam",
    "phish",
    "blocked",
    "suspend",
    "alert",
    "wallet",
    "upi",
    "gift",
    "offer",
    "deal",
    "gov-in",
    "govin",
    "nic-in",
    "govt",
)

TYPOSQUAT_PATTERNS: tuple[re.Pattern[str], ...] = (
    re.compile(r"g0v", re.I),
    re.compile(r"sb1", re.I),
    re.compile(r"paypa1", re.I),
    re.compile(r"g00gle", re.I),
    re.compile(r"amaz0n|amz0n", re.I),
    re.compile(r"f1ipkart|fl1pkart", re.I),
    re.compile(r"icic1", re.I),
    re.compile(r"hdfcbnk|hdfc-bank", re.I),
    re.compile(r"paytrm|paytmm", re.I),
    re.compile(r"phonepay|ph0nepe", re.I),
    re.compile(r"incometax-gov|gov-in", re.I),
    re.compile(r"xn--", re.I),
)

TWO_PART_PUBLIC_SUFFIXES: frozenset[str] = frozenset(
    {
        "co.in",
        "gov.in",
        "nic.in",
        "ac.in",
        "edu.in",
        "org.in",
        "net.in",
        "res.in",
        "mil.in",
        "co.uk",
        "gov.uk",
        "ac.uk",
        "org.uk",
        "com.au",
        "gov.au",
        "gc.ca",
        "gov.sg",
        "co.jp",
        "gov.jp",
    }
)


def get_root_domain(hostname: str) -> str:
    clean = re.sub(r"^www\.", "", hostname.lower()).rstrip(".")
    parts = [p for p in clean.split(".") if p]
    if len(parts) <= 2:
        return clean
    last_two = f"{parts[-2]}.{parts[-1]}"
    if last_two in TWO_PART_PUBLIC_SUFFIXES and len(parts) >= 3:
        return f"{parts[-3]}.{last_two}"
    return last_two


def is_official_government_host(hostname: str) -> bool:
    lower = hostname.lower().rstrip(".")
    return any(lower.endswith(s) and len(lower) > len(s) for s in OFFICIAL_GOV_SUFFIXES)


def is_official_education_host(hostname: str) -> bool:
    lower = hostname.lower().rstrip(".")
    return any(lower.endswith(s) and len(lower) > len(s) for s in OFFICIAL_EDU_SUFFIXES)


def is_verified_trusted_host(hostname: str) -> bool:
    root = get_root_domain(hostname)
    return is_official_government_host(hostname) or root in VERIFIED_TRUSTED_ROOT_DOMAINS


def defang_urls(text: str) -> str:
    return re.sub(
        r"https?://",
        lambda m: m.group(0).replace("http", "hxxp").replace("HTTP", "hxxp"),
        text,
        flags=re.I,
    )


def extract_primary_url(raw_content: str, content_type: str) -> dict[str, Any] | None:
    text = raw_content.strip()
    if not text:
        return None

    full_match = re.search(r'https?://[^\s<>"{}|\\^`\[\]]+', text, re.I)
    bare_match = (
        None
        if full_match
        else re.search(
            r"\b(?:www\.)?(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,15}(?:/[^\s]*)?\b",
            text,
            re.I,
        )
    )

    candidate: str | None = None
    if full_match:
        candidate = full_match.group(0)
    elif bare_match and f"@{bare_match.group(0)}" not in text:
        candidate = bare_match.group(0)

    if not candidate:
        return None

    cleaned = re.sub(r"[.,);!?]+$", "", candidate)
    has_protocol = bool(re.match(r"^https?://", cleaned, re.I))
    if re.match(r"^https://", cleaned, re.I):
        protocol = "https"
    elif re.match(r"^http://", cleaned, re.I):
        protocol = "http"
    else:
        protocol = "none"

    normalized = cleaned if has_protocol else f"https://{cleaned}"
    parsed = urlparse(normalized)
    hostname = (parsed.hostname or "").lower()
    if "." not in hostname:
        return None

    root_domain = get_root_domain(hostname)
    tld = hostname.split(".")[-1]
    stripped_text = re.sub(r"^https?://", "", text, flags=re.I).rstrip("/").lower()
    stripped_cand = re.sub(r"^https?://", "", cleaned, flags=re.I).rstrip("/").lower()
    is_standalone = content_type == "url" or stripped_text == stripped_cand

    return {
        "rawMatch": cleaned,
        "normalizedUrl": normalized,
        "hostname": hostname,
        "rootDomain": root_domain,
        "tld": tld,
        "protocol": protocol,
        "isStandaloneUrl": is_standalone,
    }


TRANSPARENT_RULES: tuple[RuleDefinition, ...] = (
    RuleDefinition(
        id="RULE_URGENCY_PRESSURE",
        name="Urgency & Account Suspension Language",
        category="Social Engineering",
        weight=22,
        severity="medium",
        patterns=(
            re.compile(r"\burgent(?:ly)?\b", re.I),
            re.compile(r"\bimmediately\b", re.I),
            re.compile(r"\bwithin\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)\b", re.I),
            re.compile(
                r"\baccount\s+(?:will\s+be\s+)?(?:blocked|suspended|frozen|deactivated|closed)\b",
                re.I,
            ),
            re.compile(r"\baction\s+required\b", re.I),
            re.compile(r"\bavoid\s+suspension\b", re.I),
            re.compile(r"\bexpir(?:es|ing)\s+(?:today|soon|within)\b", re.I),
        ),
        explanation="Pressuring users with tight deadlines or threats of account suspension is a classic social-engineering tactic meant to bypass careful verification.",
        false_positive_caveat="Legitimate university IT password-rotation notices, genuine bank pre-debit reminders, and real billing alerts also use deadline and suspension language.",
    ),
    RuleDefinition(
        id="RULE_CREDENTIAL_HARVEST",
        name="Credential, KYC or OTP Request",
        category="Credential Theft",
        weight=26,
        severity="high",
        patterns=(
            re.compile(
                r"\b(?:verify|update|complete)\s+(?:your\s+)?(?:kyc|account|identity|credentials?)\b",
                re.I,
            ),
            re.compile(
                r"\b(?:enter|share|confirm|send)\s+(?:your\s+)?(?:otp|pin|password|cvv|mpin)\b",
                re.I,
            ),
            re.compile(
                r"\breset\s+(?:your\s+)?(?:expiring\s+)?(?:campus\s+)?password\b", re.I
            ),
            re.compile(r"\bkyc\s+(?:update|pending|expired|verification)\b", re.I),
        ),
        explanation="Asking a user to verify KYC, reset passwords via a link, or share OTP/PIN values is a primary indicator of credential harvesting.",
        false_positive_caveat="Authentic enterprise or campus IT helpdesks occasionally send password-expiry reminders pointing to official institutional portals.",
    ),
    RuleDefinition(
        id="RULE_DOMAIN_SPOOFING",
        name="Government or Brand Domain Impersonation",
        category="Link & Domain",
        weight=48,
        severity="high",
        patterns=(),
        explanation="This hostname includes an official government, bank, or brand name—or lookalike typosquatting—on an unofficial third-party domain.",
        false_positive_caveat="Rare third-party community fansites or independent review blogs may include brand names in their URL, but they are never official portals.",
    ),
    RuleDefinition(
        id="RULE_SUSPICIOUS_DOMAIN_KEYWORDS",
        name="Suspicious Lure or Fake Keywords in Domain",
        category="Link & Domain",
        weight=34,
        severity="high",
        patterns=(),
        explanation="Unverified websites embedding words like kyc, verify, login, refund, claim, reward, free, fake, or govt directly inside the domain name are strongly associated with phishing storefronts.",
        false_positive_caveat="Marketing microsites occasionally use promotional words in domains; confirm ownership via the parent company's official website.",
    ),
    RuleDefinition(
        id="RULE_HIGH_RISK_TLD",
        name="High-Risk or Disposable Domain TLD",
        category="Link & Domain",
        weight=32,
        severity="high",
        patterns=(
            re.compile(
                r"https?://[^\s]*\.(?:xyz|top|tk|ml|ga|cf|gq|click|buzz|work|icu|vip|shop|online|site|live|pw|cc|loan|win|bid)(?:/|\b)",
                re.I,
            ),
            re.compile(
                r"\b[a-z0-9-]+\.(?:xyz|top|tk|ml|click|buzz|shop|online|site)\b", re.I
            ),
        ),
        explanation="Low-cost or disposable top-level domains (.xyz, .top, .tk, .click, .shop, .online) are heavily abused for temporary phishing and fake shopping websites.",
        false_positive_caveat="Some legitimate startups and indie stores use newer TLDs; always verify business registration and HTTPS identity independently.",
    ),
    RuleDefinition(
        id="RULE_INSECURE_HTTP",
        name="Unencrypted HTTP Link",
        category="Link & Domain",
        weight=20,
        severity="medium",
        patterns=(re.compile(r"http://[^\s]+", re.I),),
        explanation="Legitimate banking, government, and institutional login portals enforce HTTPS encryption rather than plain HTTP.",
        false_positive_caveat='Older internal intranet links or plain text examples sometimes omit the "s" in https://.',
    ),
    RuleDefinition(
        id="RULE_URL_SHORTENER",
        name="Obfuscated Shortened URL",
        category="Link & Domain",
        weight=24,
        severity="medium",
        patterns=(
            re.compile(
                r"https?://(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|cutt\.ly|is\.gd|shorturl\.at)/[^\s]+",
                re.I,
            ),
        ),
        explanation="URL shorteners hide the actual destination domain, preventing recipients from inspecting whether the link belongs to an official organization.",
        false_positive_caveat="Legitimate logistics carriers, event organizers, and SMS newsletters frequently use shortened links to fit character limits.",
    ),
    RuleDefinition(
        id="RULE_UPI_PIN_TRAP",
        name="UPI Collect / PIN-to-Receive Trap",
        category="Payment Fraud",
        weight=36,
        severity="high",
        patterns=(
            re.compile(
                r"\b(?:approve|accept)\s+(?:the\s+)?(?:rs\.?|₹)?\s*\d*\s*upi\s+(?:collect|request)\b",
                re.I,
            ),
            re.compile(
                r"\benter\s+(?:your\s+)?upi\s+pin\s+to\s+(?:receive|claim|get|credit)\b",
                re.I,
            ),
            re.compile(r"\bscan\s+(?:this\s+)?qr\s+(?:code\s+)?to\s+receive\b", re.I),
            re.compile(
                r"\b(?:kyc|refund|cashback|helpline|support)[\w.-]*@[a-z]{2,}\b", re.I
            ),
        ),
        explanation="You NEVER need to enter a UPI PIN, scan a QR code, or approve a collect request to receive money—doing so debits your own account.",
        false_positive_caveat="Educational warnings or scam awareness forwards that quote this pattern can also trigger the rule.",
    ),
    RuleDefinition(
        id="RULE_REWARD_LURE",
        name="Unrealistic Cashback, Lottery or Prize Lure",
        category="Social Engineering",
        weight=22,
        severity="medium",
        patterns=(
            re.compile(r"\bcongratulations\b", re.I),
            re.compile(
                r"\b(?:won|winner|selected\s+for)\s+(?:rs\.?|₹|inr|\$)?\s*[\d,]+", re.I
            ),
            re.compile(r"\bcashback\s+(?:reward|bonus|offer)\b", re.I),
            re.compile(r"\blottery|lucky\s+draw|claim\s+your\s+(?:prize|reward)\b", re.I),
        ),
        explanation="Unsolicited prize, lottery, or large cashback announcements are commonly used to bait victims into paying advance processing fees or approving UPI debits.",
        false_positive_caveat="Genuine loyalty promotions or merchant reward emails may contain cashback phrases—verify inside the official app instead of clicking links.",
    ),
    RuleDefinition(
        id="RULE_BRAND_IMPERSONATION",
        name="Financial Institution or Delivery Brand Mention",
        category="Credential Theft",
        weight=14,
        severity="low",
        patterns=(
            re.compile(
                r"\b(?:sbi|yono|hdfc|icici|axis\s+bank|rbi|npci|income\s+tax|customs|fedex|dhl|india\s+post)\b",
                re.I,
            ),
        ),
        explanation="Attackers frequently impersonate trusted banks, regulators, or courier services to manufacture instant authority.",
        false_positive_caveat="Every legitimate bank transaction alert, RBI mandate notice, or real courier tracking SMS also names the institution.",
    ),
    RuleDefinition(
        id="RULE_EMBEDDED_ACTION_LINK",
        name="Embedded Unverified External Link",
        category="Link & Domain",
        weight=18,
        severity="low",
        patterns=(re.compile(r"https?://[a-z0-9.-]+\.[a-z]{2,}(?:/[^\s]*)?", re.I),),
        explanation="Messages combining an unverified external hyperlink with an instruction to act carry elevated phishing risk if the domain is not independently confirmed.",
        false_positive_caveat="Official institutional portals (such as .edu, .gov.in, or verified bank domains) legitimately include direct HTTPS links in notifications.",
    ),
    RuleDefinition(
        id="RULE_FINANCIAL_AMOUNT",
        name="Financial Transaction / Fee Reference",
        category="Payment Fraud",
        weight=14,
        severity="low",
        patterns=(
            re.compile(r"(?:rs\.?|₹|inr)\s*[\d,]+(?:\.\d{1,2})?", re.I),
            re.compile(r"\bauto-?debit|processing\s+fee|penalty\b", re.I),
        ),
        explanation="Mentioning specific rupee amounts, penalties, or debits triggers emotional urgency and prompts hasty clicks.",
        false_positive_caveat="Routine bank SMS alerts, SIP pre-debit notifications, and utility bills naturally state exact rupee amounts.",
    ),
)

_RULE_BY_ID: dict[str, RuleDefinition] = {r.id: r for r in TRANSPARENT_RULES}


def _infer_category(text: str, triggered_ids: set[str]) -> str:
    if "RULE_UPI_PIN_TRAP" in triggered_ids or re.search(
        r"\bupi\b|@[a-z]{2,}", text, re.I
    ):
        return "UPI Fraud"
    if re.search(
        r"\b(?:customer\s+care|helpline|support\s+number|call\s+\+?\d)\b", text, re.I
    ):
        return "Fake Customer Care"
    if triggered_ids & {
        "RULE_DOMAIN_SPOOFING",
        "RULE_SUSPICIOUS_DOMAIN_KEYWORDS",
        "RULE_HIGH_RISK_TLD",
    }:
        return "Phishing"
    if re.search(r"\b(?:sbi|hdfc|icici|axis|yono|bank|auto-?debit|kyc)\b", text, re.I):
        return (
            "Phishing" if "RULE_EMBEDDED_ACTION_LINK" in triggered_ids else "Banking Scam"
        )
    if re.search(
        r"\b(?:invest|trading|guaranteed\s+returns|crypto|profit)\b", text, re.I
    ):
        return "Investment Scam"
    if re.search(r"\b(?:parcel|delivery|order|refund|courier)\b", text, re.I):
        return "Online Shopping Fraud"
    if triggered_ids & {"RULE_EMBEDDED_ACTION_LINK", "RULE_CREDENTIAL_HARVEST"}:
        return "Phishing"
    return "Other"


def _to_rule_dict(rule: RuleDefinition, matched_terms: list[str]) -> dict[str, Any]:
    return {
        "id": rule.id,
        "name": rule.name,
        "category": rule.category,
        "weight": rule.weight,
        "severity": rule.severity,
        "matchedTerms": matched_terms,
        "explanation": rule.explanation,
        "falsePositiveCaveat": rule.false_positive_caveat,
    }


def analyze_content_with_rules(raw_content: str, content_type: str) -> dict[str, Any]:
    content = raw_content.strip()
    triggered_rules: list[dict[str, Any]] = []
    raw_score = 0

    url_info = extract_primary_url(content, content_type)
    domain_info: dict[str, Any] | None = None

    is_gov = bool(url_info and is_official_government_host(url_info["hostname"]))
    is_verified = bool(url_info and is_verified_trusted_host(url_info["hostname"]))
    is_edu = bool(url_info and is_official_education_host(url_info["hostname"]))

    spoof_matches: list[str] = []
    suspicious_host_matches: list[str] = []

    if url_info:
        hostname: str = url_info["hostname"]
        root_domain: str = url_info["rootDomain"]
        tld: str = url_info["tld"]
        protocol: str = url_info["protocol"]
        is_standalone: bool = url_info["isStandaloneUrl"]
        is_ip_host = bool(re.match(r"^\d{1,3}(?:\.\d{1,3}){3}$", hostname))

        if not is_gov and not is_verified:
            for token, official_roots in IMPERSONATED_BRAND_TOKENS:
                token_re = re.compile(rf"(^|[-.]){token}([-.]|$)|{token}", re.I)
                if token_re.search(hostname) and root_domain not in official_roots:
                    spoof_matches.append(
                        f'"{token}" on unofficial domain {root_domain}'
                    )

            if re.search(r"(?:^|[.-])gov(?:t|in|-in|\.in)?(?:[.-]|$)", hostname, re.I):
                spoof_matches.append(f"Government lookalike pattern on {root_domain}")

            for tp in TYPOSQUAT_PATTERNS:
                m = tp.search(hostname)
                if m:
                    spoof_matches.append(f'Lookalike / typosquat "{m.group(0)}"')

            if is_ip_host:
                spoof_matches.append(f"Raw IP address host ({hostname})")

            for word in SUSPICIOUS_HOST_WORDS:
                if word in hostname:
                    suspicious_host_matches.append(word)

            hyphen_count = hostname.count("-")
            dot_count = hostname.count(".")
            if hyphen_count >= 2:
                suspicious_host_matches.append(f"{hyphen_count} hyphens in hostname")
            if dot_count >= 3 and not is_edu:
                suspicious_host_matches.append(f"Deep subdomain nesting ({hostname})")

        if is_gov:
            authority = "official_government"
            authority_label = f"Verified Official Government Domain ({root_domain})"
        elif is_verified:
            authority = "verified_trusted"
            authority_label = f"Verified Official Platform ({root_domain})"
        elif spoof_matches:
            authority = "spoofed_impersonation"
            authority_label = f"Impersonation / Spoofed Domain ({root_domain})"
        else:
            authority = "unverified_external"
            authority_label = f"Unverified External Domain ({root_domain})"

        domain_info = {
            "extractedDomain": hostname,
            "rootDomain": root_domain,
            "protocol": protocol,
            "authority": authority,
            "authorityLabel": authority_label,
            "isStandaloneUrl": is_standalone,
        }

        if not is_gov and not is_verified and tld in HIGH_RISK_TLDS:
            tld_rule = _RULE_BY_ID["RULE_HIGH_RISK_TLD"]
            triggered_rules.append(_to_rule_dict(tld_rule, [f".{tld} ({hostname})"]))
            raw_score += tld_rule.weight

        if spoof_matches:
            spoof_rule = _RULE_BY_ID["RULE_DOMAIN_SPOOFING"]
            dedup_spoof = list(dict.fromkeys(spoof_matches))[:4]
            triggered_rules.append(_to_rule_dict(spoof_rule, dedup_spoof))
            raw_score += spoof_rule.weight

        if suspicious_host_matches:
            kw_rule = _RULE_BY_ID["RULE_SUSPICIOUS_DOMAIN_KEYWORDS"]
            dedup_kw = list(dict.fromkeys(suspicious_host_matches))[:5]
            triggered_rules.append(_to_rule_dict(kw_rule, dedup_kw))
            raw_score += kw_rule.weight

    for rule in TRANSPARENT_RULES:
        if rule.id in {
            "RULE_DOMAIN_SPOOFING",
            "RULE_SUSPICIOUS_DOMAIN_KEYWORDS",
            "RULE_HIGH_RISK_TLD",
        }:
            continue
        if (
            url_info
            and (is_gov or is_verified)
            and (
                rule.id == "RULE_EMBEDDED_ACTION_LINK"
                or (
                    url_info["isStandaloneUrl"]
                    and rule.id == "RULE_BRAND_IMPERSONATION"
                )
            )
        ):
            continue
        if url_info and url_info["isStandaloneUrl"] and rule.id == "RULE_EMBEDDED_ACTION_LINK":
            continue

        matched: list[str] = []
        for pattern in rule.patterns:
            m = pattern.search(content)
            if m and m.group(0).strip() not in matched:
                matched.append(m.group(0).strip())
        if matched:
            triggered_rules.append(_to_rule_dict(rule, matched))
            raw_score += rule.weight

    if (
        url_info
        and url_info["isStandaloneUrl"]
        and (is_gov or is_verified)
        and url_info["protocol"] != "http"
    ):
        raw_score = 0

    if (
        url_info
        and url_info["isStandaloneUrl"]
        and not is_gov
        and not is_verified
        and not is_edu
        and raw_score == 0
    ):
        triggered_rules.append(
            {
                "id": "RULE_UNVERIFIED_EXTERNAL_DOMAIN",
                "name": "Unverified External Website (Not on Official Registry)",
                "category": "Link & Domain",
                "weight": 25,
                "severity": "low",
                "matchedTerms": [url_info["rootDomain"]],
                "explanation": "This domain is not a recognized government (.gov.in / .nic.in / .gov) or verified major banking/platform domain. Live DNS and HTTPS verification is required before trusting it with personal data or payments.",
                "falsePositiveCaveat": "Many small businesses, blogs, and newer legitimate websites are not on official government/bank registries.",
            }
        )
        raw_score += 25

    score = min(100, raw_score)
    triggered_ids = {r["id"] for r in triggered_rules}

    if score >= 70:
        verdict = "High Risk"
    elif score >= 45:
        verdict = "Suspicious"
    elif score >= 20:
        verdict = "Low Risk"
    else:
        verdict = "Safe"

    has_hard_indicator = bool(
        triggered_ids
        & {
            "RULE_HIGH_RISK_TLD",
            "RULE_UPI_PIN_TRAP",
            "RULE_INSECURE_HTTP",
            "RULE_DOMAIN_SPOOFING",
            "RULE_SUSPICIOUS_DOMAIN_KEYWORDS",
        }
    )

    if (is_gov or is_verified) and score == 0:
        confidence = "High"
    elif not triggered_rules:
        confidence = "Moderate"
    elif has_hard_indicator and score >= 60:
        confidence = "High"
    elif len(triggered_rules) >= 2:
        confidence = "Moderate"
    else:
        confidence = "Low"

    has_trusted_pattern = bool(
        is_gov
        or is_verified
        or is_edu
        or re.search(r"https://[a-z0-9.-]+\.(?:edu|gov\.in|ac\.in|org)\b", content, re.I)
    )

    if url_info and url_info["isStandaloneUrl"] and is_gov and score == 0:
        fp_note = (
            f"Verified Official Government Domain ({url_info['rootDomain']}): "
            "Restricted government domains (.gov.in, .nic.in, .gov) can only be registered by authorized government bodies. "
            "Always ensure the browser address bar shows exact HTTPS spelling."
        )
    elif url_info and url_info["isStandaloneUrl"] and is_verified and score == 0:
        fp_note = (
            f"Verified Official Domain ({url_info['rootDomain']}): "
            "Matches CyberShield's trusted registry of official banking, public utility, and platform root domains."
        )
    elif has_trusted_pattern and score >= 45:
        fp_note = "Caution: Possible False Positive. This message matched urgency/credential keywords, yet references an institutional HTTPS domain (.edu / .gov.in / .org). Manual review is strongly recommended before treating as confirmed fraud."
    elif not has_hard_indicator and score >= 45:
        fp_note = "Notice: This alert is driven primarily by linguistic urgency and financial keywords without a spoofed domain or UPI PIN trap. Genuine bank or IT notifications can trigger similar patterns—request manual review if you recognize the sender."
    else:
        fp_note = "Automated domain & keyword rules inspect URL structure and message patterns. Run or view live DNS/HTTPS verification below to confirm whether an external website actually exists and has valid TLS."

    if url_info and url_info["isStandaloneUrl"] and is_gov and score == 0:
        summary = f"Official Government Website Verified ({url_info['rootDomain']}) — 0/100 Risk (Safe)."
    elif url_info and url_info["isStandaloneUrl"] and is_verified and score == 0:
        summary = f"Verified Official Website ({url_info['rootDomain']}) — 0/100 Risk (Safe)."
    elif not triggered_rules:
        summary = "No suspicious patterns were matched in this content."
    else:
        plural = "" if len(triggered_rules) == 1 else "s"
        summary = f"Matched {len(triggered_rules)} predefined rule{plural} totaling a {score}/100 automated risk score ({verdict})."

    if verdict == "High Risk":
        recommended_action = "Do NOT open this link, enter passwords/OTPs, or approve any payment. Report the domain or verify through the official app/helpline (1930 for financial fraud)."
    elif verdict == "Suspicious":
        recommended_action = 'Pause before trusting this link or message. Independently verify the exact root domain through official channels. If you believe this is a legitimate institutional message, click "Request Manual Review".'
    elif verdict == "Low Risk":
        recommended_action = "This website is unverified or has minor caution signals. Check the Live Website Verification panel below before entering any personal or payment details."
    elif is_gov or is_verified:
        recommended_action = "Official domain verified. You may proceed safely—just ensure HTTPS is active in your browser address bar."
    else:
        recommended_action = "No obvious rule indicators detected. Maintain standard digital hygiene when entering credentials or approving payments."

    return {
        "id": f"SCAN-{int(time.time() * 1000):X}",
        "contentType": content_type,
        "content": content,
        "defangedContent": defang_urls(content),
        "score": score,
        "verdict": verdict,
        "confidence": confidence,
        "inferredCategory": _infer_category(content, triggered_ids),
        "triggeredRules": triggered_rules,
        "summary": summary,
        "recommendedAction": recommended_action,
        "falsePositiveRiskNote": fp_note,
        "domainInfo": domain_info,
        "analyzedAt": datetime.now(timezone.utc).isoformat(),
    }
