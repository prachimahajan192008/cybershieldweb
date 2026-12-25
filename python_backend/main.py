"""
CyberShield — Python FastAPI Backend Server

Drop-in Python replacement for server.ts that preserves 100% of CyberShield's
existing UI, content, and API contracts while powering every backend route
with Python libraries (FastAPI, Pydantic, httpx, google-genai, standard-lib
socket/ipaddress/wave) and serving the exact compiled frontend from ../dist.
"""

from __future__ import annotations

import asyncio
import base64
import io
import ipaddress
import json
import os
import re
import socket
import wave
from collections import OrderedDict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal
from urllib.parse import urlparse

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .scam_rules import (
    analyze_content_with_rules,
    get_root_domain,
    is_official_government_host,
    is_verified_trusted_host,
)
from .upi_validator import evaluate_upi_id

# Load .env from project root first, then python_backend/.env if present
ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env")
load_dotenv(Path(__file__).resolve().parent / ".env")

DIST_DIR = ROOT_DIR / "dist"
CGNAT_NETWORK = ipaddress.ip_network("100.64.0.0/10")

DEFAULT_TEXT_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
DEFAULT_TTS_MODEL = os.getenv("GEMINI_TTS_MODEL", "gemini-2.5-flash-preview-tts")

TTS_CACHE_MAX = 48
_tts_cache: OrderedDict[str, bytes] = OrderedDict()

app = FastAPI(
    title="CyberShield Python API",
    description="Python FastAPI backend powering CyberShield URL verification, rule analysis, UPI inspection, AI coaching, and bilingual voice guidance.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Pydantic Request Schemas (mirroring server.ts Zod schemas)
# ---------------------------------------------------------------------------

class AnalyzeRequest(BaseModel):
    content: str = Field(..., min_length=5, max_length=3000)
    contentType: Literal["url", "email", "sms", "whatsapp", "social"]
    automatedScore: float = Field(..., ge=0, le=100)
    triggeredRuleIds: list[str] = Field(default_factory=list, max_length=20)


class ScanRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=5000)
    contentType: Literal["url", "email", "sms", "whatsapp", "social"] = "sms"


class UpiCheckRequest(BaseModel):
    upiId: str = Field(..., min_length=3, max_length=120)
    communityEntries: list[dict[str, Any]] = Field(default_factory=list)


class DimensionsInput(BaseModel):
    knowledge: float | None = Field(default=None, ge=0, le=100)
    recognition: float | None = Field(default=None, ge=0, le=100)
    decision: float | None = Field(default=None, ge=0, le=100)


class TopicPerformanceInput(BaseModel):
    topic: str
    score: float | None = Field(default=None, ge=0, le=100)
    attempts: int = Field(..., ge=0)


class CoachRequest(BaseModel):
    xp: int = Field(..., ge=0)
    level: int = Field(..., ge=1)
    completedChallengesCount: int = Field(..., ge=0)
    dimensions: DimensionsInput
    topicPerformance: list[TopicPerformanceInput]
    repeatedMistakes: list[str] = Field(default_factory=list, max_length=10)
    userQuestion: str | None = Field(default=None, max_length=400)


class TtsRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=1200)
    language: Literal["en", "hi"] = "en"
    slow: bool = True


class VerifyUrlRequest(BaseModel):
    url: str = Field(..., min_length=3, max_length=500)


# ---------------------------------------------------------------------------
# Gemini SDK & Helper Utilities
# ---------------------------------------------------------------------------

def _get_api_key() -> str | None:
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key or key == "MY_GEMINI_API_KEY":
        return None
    return key


def _get_genai_client():
    api_key = _get_api_key()
    if not api_key:
        return None
    from google import genai  # lazy import keeps server runnable even without key

    return genai.Client(api_key=api_key)


def _is_private_or_reserved_ip(ip_str: str) -> bool:
    try:
        addr = ipaddress.ip_address(ip_str)
    except ValueError:
        return True

    if isinstance(addr, ipaddress.IPv6Address) and addr.ipv4_mapped is not None:
        addr = addr.ipv4_mapped

    if isinstance(addr, ipaddress.IPv4Address) and addr in CGNAT_NETWORK:
        return True

    return bool(
        addr.is_private
        or addr.is_loopback
        or addr.is_link_local
        or addr.is_multicast
        or addr.is_reserved
        or addr.is_unspecified
    )


def _ensure_wav_bytes(audio_bytes: bytes, mime_type: str | None = None) -> bytes:
    """Wrap raw 16-bit 24kHz mono PCM in a standard RIFF WAV header when needed."""
    if audio_bytes[:4] == b"RIFF":
        return audio_bytes

    sample_rate = 24000
    if mime_type:
        m = re.search(r"rate=(\d+)", mime_type)
        if m:
            sample_rate = int(m.group(1))

    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(audio_bytes)
    return buf.getvalue()


# ---------------------------------------------------------------------------
# REST API Routes (100% compatible with CyberShield frontend)
# ---------------------------------------------------------------------------

@app.get("/api/health")
async def health_check() -> dict[str, str]:
    return {"status": "ok", "runtime": "python-fastapi"}


@app.post("/api/scan")
async def scan_content(payload: ScanRequest) -> dict[str, Any]:
    """Run CyberShield's transparent deterministic rule engine in Python."""
    return analyze_content_with_rules(payload.content, payload.contentType)


@app.post("/api/check-upi")
async def check_upi(payload: UpiCheckRequest) -> dict[str, Any]:
    """Run CyberShield's UPI VPA validator and impersonation inspector in Python."""
    return evaluate_upi_id(payload.upiId, payload.communityEntries)


@app.post("/api/verify-url")
async def verify_url(payload: VerifyUrlRequest) -> dict[str, Any]:
    raw = payload.url.strip()
    normalized = raw if re.match(r"^https?://", raw, re.I) else f"https://{raw}"
    parsed = urlparse(normalized)
    if not parsed.hostname:
        raise HTTPException(status_code=400, detail="Unable to parse URL hostname.")

    hostname = parsed.hostname.lower()
    root_domain = get_root_domain(hostname)
    is_gov = is_official_government_host(hostname)
    is_trusted = is_verified_trusted_host(hostname)
    checked_at = datetime.now(timezone.utc).isoformat()

    # Pre-DNS SSRF protection
    is_ip_literal = False
    try:
        ipaddress.ip_address(hostname)
        is_ip_literal = True
    except ValueError:
        is_ip_literal = False

    if (
        hostname == "localhost"
        or hostname.endswith(".local")
        or hostname.endswith(".internal")
        or (is_ip_literal and _is_private_or_reserved_ip(hostname))
    ):
        return {
            "url": normalized,
            "hostname": hostname,
            "rootDomain": root_domain,
            "dnsExists": False,
            "resolvedIpsCount": 0,
            "httpsReachable": False,
            "tlsValid": False,
            "httpStatus": None,
            "isOfficialGov": False,
            "isVerifiedTrusted": False,
            "status": "blocked_private_host",
            "summary": "Private or local network host cannot be verified as a public website.",
            "checkedAt": checked_at,
        }

    # Step 1: Live async DNS resolution
    loop = asyncio.get_running_loop()
    try:
        addr_info = await loop.getaddrinfo(
            hostname, None, type=socket.SOCK_STREAM
        )
        resolved_ips = list(dict.fromkeys(str(info[4][0]) for info in addr_info))
    except OSError:
        return {
            "url": normalized,
            "hostname": hostname,
            "rootDomain": root_domain,
            "dnsExists": False,
            "resolvedIpsCount": 0,
            "httpsReachable": False,
            "tlsValid": False,
            "httpStatus": None,
            "isOfficialGov": is_gov,
            "isVerifiedTrusted": is_trusted,
            "status": "nonexistent_domain",
            "summary": f'Live DNS lookup failed (NXDOMAIN): "{hostname}" does not resolve to any active website on the internet. Treat as fake, unregistered, or taken-down.',
            "checkedAt": checked_at,
        }

    # Post-DNS SSRF protection
    if not resolved_ips or any(_is_private_or_reserved_ip(ip) for ip in resolved_ips):
        return {
            "url": normalized,
            "hostname": hostname,
            "rootDomain": root_domain,
            "dnsExists": True,
            "resolvedIpsCount": len(resolved_ips),
            "httpsReachable": False,
            "tlsValid": False,
            "httpStatus": None,
            "isOfficialGov": False,
            "isVerifiedTrusted": False,
            "status": "blocked_private_host",
            "summary": "Domain resolves to a reserved/private IP address and is not a valid public website.",
            "checkedAt": checked_at,
        }

    # Step 2: Live HTTPS/TLS reachability check (3.5s timeout, no auto-redirects)
    https_reachable = False
    tls_valid = False
    http_status: int | None = None
    https_target = f"https://{hostname}{parsed.path or '/'}"

    try:
        async with httpx.AsyncClient(
            follow_redirects=False,
            timeout=3.5,
            verify=True,
            headers={"User-Agent": "CyberShield-URL-Verifier/1.0"},
        ) as client:
            resp = await client.head(https_target)
            if resp.status_code in {403, 405}:
                resp = await client.get(https_target)
            http_status = resp.status_code
            https_reachable = True
            tls_valid = True
    except httpx.HTTPError:
        https_reachable = False
        tls_valid = False

    if is_gov:
        return {
            "url": normalized,
            "hostname": hostname,
            "rootDomain": root_domain,
            "dnsExists": True,
            "resolvedIpsCount": len(resolved_ips),
            "httpsReachable": https_reachable,
            "tlsValid": tls_valid,
            "httpStatus": http_status,
            "isOfficialGov": True,
            "isVerifiedTrusted": True,
            "status": "verified_official",
            "summary": (
                f"Verified Official Government Website ({root_domain}): Live DNS active and HTTPS TLS handshake succeeded (HTTP {http_status})."
                if https_reachable
                else f"Verified Official Government Domain ({root_domain}): Live DNS active under restricted government registry. (Some government firewalls restrict automated HEAD probes.)"
            ),
            "checkedAt": checked_at,
        }

    if is_trusted:
        return {
            "url": normalized,
            "hostname": hostname,
            "rootDomain": root_domain,
            "dnsExists": True,
            "resolvedIpsCount": len(resolved_ips),
            "httpsReachable": https_reachable,
            "tlsValid": tls_valid,
            "httpStatus": http_status,
            "isOfficialGov": False,
            "isVerifiedTrusted": True,
            "status": "verified_reachable",
            "summary": (
                f"Verified Official Platform ({root_domain}): Live DNS active and valid HTTPS response (HTTP {http_status})."
                if https_reachable
                else f"Verified Official Platform ({root_domain}): Live DNS active under trusted registry."
            ),
            "checkedAt": checked_at,
        }

    if not https_reachable:
        return {
            "url": normalized,
            "hostname": hostname,
            "rootDomain": root_domain,
            "dnsExists": True,
            "resolvedIpsCount": len(resolved_ips),
            "httpsReachable": False,
            "tlsValid": False,
            "httpStatus": None,
            "isOfficialGov": False,
            "isVerifiedTrusted": False,
            "status": "unreachable_or_tls_error",
            "summary": f'Domain "{hostname}" exists in DNS but failed live HTTPS/TLS verification or timed out. Do not enter credentials or payment info here.',
            "checkedAt": checked_at,
        }

    return {
        "url": normalized,
        "hostname": hostname,
        "rootDomain": root_domain,
        "dnsExists": True,
        "resolvedIpsCount": len(resolved_ips),
        "httpsReachable": True,
        "tlsValid": True,
        "httpStatus": http_status,
        "isOfficialGov": False,
        "isVerifiedTrusted": False,
        "status": "unverified_reachable",
        "summary": f'Website "{hostname}" is live over HTTPS (HTTP {http_status}), but it is NOT an official government or verified major banking domain—still inspect carefully for brand spoofing.',
        "checkedAt": checked_at,
    }


@app.post("/api/analyze")
async def analyze_second_opinion(payload: AnalyzeRequest) -> JSONResponse:
    client = _get_genai_client()
    if client is None:
        return JSONResponse(
            status_code=503,
            content={
                "error": "AI second opinion is not configured in this environment. Configure GEMINI_API_KEY to enable contextual Gemini evaluations; transparent rules remain fully active."
            },
        )

    from google.genai import types

    prompt = "\n\n".join(
        [
            f"Channel: {payload.contentType}",
            f"Automated Rule Score: {payload.automatedScore}/100",
            f"Triggered Rules: {', '.join(payload.triggeredRuleIds) or 'None'}",
            f"Message Content:\n{payload.content}",
        ]
    )

    schema = {
        "type": "OBJECT",
        "properties": {
            "assessment": {"type": "STRING"},
            "falsePositiveLikelihood": {
                "type": "STRING",
                "enum": ["Low", "Moderate", "High"],
            },
            "keySignals": {"type": "ARRAY", "items": {"type": "STRING"}},
            "recommendedVerification": {"type": "STRING"},
        },
        "required": [
            "assessment",
            "falsePositiveLikelihood",
            "keySignals",
            "recommendedVerification",
        ],
    }

    try:
        response = await asyncio.to_thread(
            client.models.generate_content,
            model=DEFAULT_TEXT_MODEL,
            contents=prompt,
            config=types.GenerateContentConfig(
                system_instruction=(
                    "You are a cybersecurity triage analyst helping citizens evaluate whether a flagged message "
                    "is genuine fraud or a possible false positive caused by surface keyword rules. Keep your "
                    "response concise (under 90 words), neutral, and practical. Never advise clicking unknown "
                    "links or sharing OTP/PIN."
                ),
                response_mime_type="application/json",
                response_schema=schema,
            ),
        )
        raw_text = (response.text or "").strip()
        if not raw_text:
            return JSONResponse(
                status_code=502,
                content={"error": "Received an empty response from the AI service."},
            )
        parsed_json = json.loads(raw_text)
        return JSONResponse(content={**parsed_json, "model": DEFAULT_TEXT_MODEL})
    except Exception as exc:
        print(f"Gemini /api/analyze error: {exc}")
        return JSONResponse(
            status_code=502,
            content={
                "error": "AI second opinion could not be completed at this moment. Transparent rule analysis remains available."
            },
        )


@app.post("/api/coach")
async def personal_coach(payload: CoachRequest) -> JSONResponse:
    client = _get_genai_client()
    if client is None:
        return JSONResponse(
            status_code=503,
            content={
                "error": "AI Personal Cybersecurity Coach requires GEMINI_API_KEY. Your real local Cyber Safety Profile and deterministic recommendations remain fully active."
            },
        )

    from google.genai import types

    topics_text = "\n".join(
        f"- {t.topic}: {f'{t.score}% ({t.attempts} attempts)' if t.score is not None else 'Not attempted'}"
        for t in payload.topicPerformance
    )
    mistakes_text = (
        "\n".join(f"- {m}" for m in payload.repeatedMistakes)
        if payload.repeatedMistakes
        else "None logged yet"
    )
    question_text = (
        f"Learner Question: {payload.userQuestion.strip()}"
        if payload.userQuestion and payload.userQuestion.strip()
        else "Learner Question: Provide a targeted next-step training plan."
    )

    summary_prompt = "\n\n".join(
        [
            f"Learner Level: {payload.level} ({payload.xp} XP, {payload.completedChallengesCount} completed activities)",
            (
                f"Dimensions -> Knowledge: {payload.dimensions.knowledge if payload.dimensions.knowledge is not None else 'Not yet tested'}, "
                f"Recognition: {payload.dimensions.recognition if payload.dimensions.recognition is not None else 'Not yet tested'}, "
                f"Decision-making: {payload.dimensions.decision if payload.dimensions.decision is not None else 'Not yet tested'}"
            ),
            f"Topic Scores:\n{topics_text}",
            f"Observed Mistakes:\n{mistakes_text}",
            question_text,
        ]
    )

    schema = {
        "type": "OBJECT",
        "properties": {
            "headline": {"type": "STRING"},
            "diagnosis": {"type": "STRING"},
            "strengths": {"type": "ARRAY", "items": {"type": "STRING"}},
            "priorityGaps": {"type": "ARRAY", "items": {"type": "STRING"}},
            "actionPlan": {
                "type": "ARRAY",
                "items": {
                    "type": "OBJECT",
                    "properties": {
                        "title": {"type": "STRING"},
                        "targetModule": {
                            "type": "STRING",
                            "enum": [
                                "playground",
                                "escape",
                                "arena",
                                "lab",
                                "checker",
                                "upi",
                                "profile",
                            ],
                        },
                        "reason": {"type": "STRING"},
                    },
                    "required": ["title", "targetModule", "reason"],
                },
            },
        },
        "required": ["headline", "diagnosis", "strengths", "priorityGaps", "actionPlan"],
    }

    try:
        response = await asyncio.to_thread(
            client.models.generate_content,
            model=DEFAULT_TEXT_MODEL,
            contents=summary_prompt,
            config=types.GenerateContentConfig(
                system_instruction=(
                    "You are CyberShield's AI Personal Cybersecurity Coach. Analyze ONLY the learner's "
                    "demonstrated performance data—never invent scores for untested topics. Highlight gaps "
                    "between knowing rules (Knowledge) and making safe decisions under pressure (Decision-making). "
                    "Recommend 2-3 specific CyberShield modules using valid targetModule values: playground, "
                    "escape, arena, lab, checker, upi, profile. Keep tone encouraging, clear, and concise."
                ),
                response_mime_type="application/json",
                response_schema=schema,
            ),
        )
        raw_text = (response.text or "").strip()
        if not raw_text:
            return JSONResponse(
                status_code=502,
                content={"error": "Received an empty response from the AI Coach service."},
            )
        parsed_json = json.loads(raw_text)
        return JSONResponse(content={**parsed_json, "model": DEFAULT_TEXT_MODEL})
    except Exception as exc:
        print(f"Gemini /api/coach error: {exc}")
        return JSONResponse(
            status_code=502,
            content={
                "error": "AI Personal Cybersecurity Coach could not respond right now. Your deterministic profile insights remain available."
            },
        )


@app.post("/api/tts")
async def text_to_speech(payload: TtsRequest) -> Response:
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Invalid voice guidance request.")

    client = _get_genai_client()
    if client is None:
        return JSONResponse(
            status_code=503,
            content={"error": "Natural AI voice is unavailable without GEMINI_API_KEY."},
        )

    cache_key = f"{payload.language}:{text}"
    if cache_key in _tts_cache:
        _tts_cache.move_to_end(cache_key)
        return Response(
            content=_tts_cache[cache_key],
            media_type="audio/wav",
            headers={
                "Cache-Control": "public, max-age=3600",
                "X-TTS-Cache": "HIT",
            },
        )

    from google.genai import types

    style_prompt = (
        f"Read aloud clearly in a warm, polite native Indian Hindi voice for senior citizens: {text}"
        if payload.language == "hi"
        else f"Read aloud clearly in a warm, polite Indian English voice for senior citizens: {text}"
    )

    try:
        response = await asyncio.to_thread(
            client.models.generate_content,
            model=DEFAULT_TTS_MODEL,
            contents=style_prompt,
            config=types.GenerateContentConfig(
                response_modalities=["AUDIO"],
                speech_config=types.SpeechConfig(
                    voice_config=types.VoiceConfig(
                        prebuilt_voice_config=types.PrebuiltVoiceConfig(
                            voice_name="Kore"
                        )
                    )
                ),
            ),
        )

        candidates = getattr(response, "candidates", None) or []
        parts = candidates[0].content.parts if candidates and candidates[0].content else []
        inline = getattr(parts[0], "inline_data", None) if parts else None
        raw_data = getattr(inline, "data", None) if inline else None
        mime_type = getattr(inline, "mime_type", None) if inline else None

        if not raw_data:
            return JSONResponse(
                status_code=502,
                content={"error": "Voice service returned empty audio."},
            )

        audio_bytes = (
            base64.b64decode(raw_data) if isinstance(raw_data, str) else bytes(raw_data)
        )
        wav_bytes = _ensure_wav_bytes(audio_bytes, mime_type)

        if len(_tts_cache) >= TTS_CACHE_MAX:
            _tts_cache.popitem(last=False)
        _tts_cache[cache_key] = wav_bytes

        return Response(
            content=wav_bytes,
            media_type="audio/wav",
            headers={
                "Cache-Control": "public, max-age=3600",
                "X-TTS-Cache": "MISS",
            },
        )
    except Exception as exc:
        print(f"Gemini /api/tts error: {exc}")
        return JSONResponse(
            status_code=502,
            content={
                "error": "Natural voice generation failed; falling back to device voice."
            },
        )


# ---------------------------------------------------------------------------
# Serve the Exact Compiled CyberShield UI (Zero Visual / Content Changes)
# ---------------------------------------------------------------------------

if (DIST_DIR / "assets").is_dir():
    app.mount(
        "/assets",
        StaticFiles(directory=str(DIST_DIR / "assets")),
        name="assets",
    )


@app.get("/{full_path:path}")
async def serve_spa(full_path: str) -> Response:
    if full_path.startswith("api/"):
        raise HTTPException(status_code=404, detail="API endpoint not found.")

    if not DIST_DIR.is_dir():
        return JSONResponse(
            status_code=503,
            content={
                "error": "Frontend bundle not built yet. Run `npm run build` in the repo root first so FastAPI can serve dist/index.html."
            },
        )

    if full_path:
        candidate = (DIST_DIR / full_path).resolve()
        if candidate.is_file() and candidate.is_relative_to(DIST_DIR.resolve()):
            return FileResponse(candidate)

    index_file = DIST_DIR / "index.html"
    if not index_file.is_file():
        raise HTTPException(status_code=404, detail="dist/index.html not found.")
    return FileResponse(index_file)
