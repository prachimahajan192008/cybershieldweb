"""
UPI Virtual Payment Address (VPA) validator and impersonation inspector
(Python port of src/engine/upiValidator.ts).
"""

from __future__ import annotations

import re
from typing import Any

KNOWN_UPI_HANDLES: dict[str, str] = {
    "okaxis": "Google Pay (Axis Bank)",
    "okicici": "Google Pay (ICICI Bank)",
    "oksbi": "Google Pay (SBI)",
    "okhdfcbank": "Google Pay (HDFC Bank)",
    "ybl": "PhonePe (Yes Bank)",
    "ibl": "PhonePe (ICICI Bank)",
    "axl": "PhonePe (Axis Bank)",
    "paytm": "Paytm Payments / Partner Bank",
    "ptyes": "Paytm (Yes Bank)",
    "ptsbi": "Paytm (SBI)",
    "upi": "BHIM UPI",
    "icici": "ICICI iMobile",
    "sbi": "SBI YONO",
    "hdfcbank": "HDFC Bank",
}

SUSPICIOUS_USERNAME_KEYWORDS: tuple[str, ...] = (
    "kyc",
    "refund",
    "cashback",
    "helpline",
    "support",
    "customer",
    "care",
    "verify",
    "prize",
    "lottery",
    "customs",
    "police",
)

_VPA_REGEX = re.compile(r"^[a-z0-9._-]{2,64}@[a-z0-9]{2,32}$", re.I)


def mask_upi_id(upi_id: str) -> str:
    parts = upi_id.split("@")
    if len(parts) != 2 or not parts[0] or not parts[1]:
        return upi_id
    user, handle = parts
    if len(user) <= 3:
        return f"{user[0]}***@{handle}"
    return f"{user[:3]}***{user[-1]}@{handle}"


def evaluate_upi_id(
    raw_input: str, community_entries: list[dict[str, Any]] | None = None
) -> dict[str, Any]:
    upi_id = raw_input.strip().lower()
    entries = community_entries or []

    if not _VPA_REGEX.match(upi_id):
        return {
            "upiId": upi_id,
            "formatValid": False,
            "username": "",
            "handle": "",
            "pspProvider": "Unknown",
            "knownHandle": False,
            "riskFlags": [
                "Does not match standard UPI VPA format (username@bankhandle)."
            ],
            "communityMatches": [],
            "overallStatus": "Invalid Format",
            "disclaimer": "Syntax check only. Valid UPI format never guarantees beneficiary identity or account existence.",
        }

    username, handle = upi_id.split("@", 1)
    psp_provider = KNOWN_UPI_HANDLES.get(handle, "Unlisted / Custom PSP Handle")
    known_handle = handle in KNOWN_UPI_HANDLES

    risk_flags: list[str] = []
    if not known_handle:
        risk_flags.append(
            f'Handle "@{handle}" is not on the common major consumer PSP list — verify the merchant independently.'
        )

    matched_keywords = [kw for kw in SUSPICIOUS_USERNAME_KEYWORDS if kw in username]
    if matched_keywords:
        risk_flags.append(
            f"Username contains frequently abused impersonation term(s): {', '.join(matched_keywords)}. Official banks and helplines do not collect funds via support UPI IDs."
        )

    community_matches = [
        entry
        for entry in entries
        if str(entry.get("upiId", "")).lower() == upi_id
    ]

    overall_status = "No Community Flags"
    if any(
        m.get("verificationTier") in {"moderator_reviewed", "officially_verified"}
        for m in community_matches
    ):
        overall_status = "Moderator-Reviewed Warning"
    elif community_matches or matched_keywords:
        overall_status = "User-Submitted Caution"

    return {
        "upiId": upi_id,
        "maskedUpiId": mask_upi_id(upi_id),
        "formatValid": True,
        "username": username,
        "handle": handle,
        "pspProvider": psp_provider,
        "knownHandle": known_handle,
        "riskFlags": risk_flags,
        "communityMatches": community_matches,
        "overallStatus": overall_status,
        "disclaimer": "Live beneficiary name verification requires an authorized NPCI/PSP bank integration (unavailable in local simulation mode). A single unverified community report never automatically proves fraud.",
    }
