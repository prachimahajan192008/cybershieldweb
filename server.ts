import 'dotenv/config';
import dns from 'node:dns/promises';
import fs from 'node:fs';
import net from 'node:net';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { z } from 'zod';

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

const VERIFIED_TRUSTED_ROOT_DOMAINS = new Set<string>([
  'mygov.in',
  'irctc.co.in',
  'rbi.org.in',
  'npci.org.in',
  'bhimupi.org.in',
  'sebi.gov.in',
  'isc.org.in',
  'cert-in.org.in',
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

function getRootDomain(hostname: string): string {
  const clean = hostname.toLowerCase().replace(/^www\./, '').replace(/\.$/, '');
  const parts = clean.split('.').filter(Boolean);
  if (parts.length <= 2) return clean;
  const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
  if (TWO_PART_PUBLIC_SUFFIXES.has(lastTwo) && parts.length >= 3) {
    return `${parts[parts.length - 3]}.${lastTwo}`;
  }
  return lastTwo;
}

function isOfficialGovernmentHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/\.$/, '');
  return OFFICIAL_GOV_SUFFIXES.some(
    (suffix) => lower.endsWith(suffix) && lower.length > suffix.length
  );
}

function isVerifiedTrustedHost(hostname: string): boolean {
  const root = getRootDomain(hostname);
  return isOfficialGovernmentHost(hostname) || VERIFIED_TRUSTED_ROOT_DOMAINS.has(root);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '256kb' }));

const analyzeRequestSchema = z.object({
  content: z.string().min(5).max(3000),
  contentType: z.enum(['url', 'email', 'sms', 'whatsapp', 'social']),
  automatedScore: z.number().min(0).max(100),
  triggeredRuleIds: z.array(z.string()).max(20),
});

let cachedTtsClient: GoogleGenAI | null = null;
function getTtsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!cachedTtsClient) {
    cachedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsClient;
}

const ttsCache = new Map<string, Buffer>();
const TTS_CACHE_MAX = 48;

const ttsRequestSchema = z.object({
  text: z.string().trim().min(1).max(1200),
  language: z.enum(['en', 'hi']).default('en'),
  slow: z.boolean().optional().default(true),
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/tts', async (req, res) => {
  const parsed = ttsRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid voice guidance request.' });
  }

  const ttsAi = getTtsClient();
  if (!ttsAi) {
    return res.status(503).json({
      error: 'Natural AI voice is unavailable without GEMINI_API_KEY.',
    });
  }

  const { text, language } = parsed.data;
  const cacheKey = `${language}:${text}`;
  const cachedAudio = ttsCache.get(cacheKey);
  if (cachedAudio) {
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-TTS-Cache', 'HIT');
    return res.send(cachedAudio);
  }

  try {
    const style =
      language === 'hi'
        ? 'Warm, clear, polite native Indian Hindi speaker reading aloud clearly for senior citizens.'
        : 'Warm, clear, polite Indian English speaker reading aloud clearly for senior citizens.';

    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text,
              speechMetadata: {
                style,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      return res.status(502).json({
        error: 'Voice service returned empty audio.',
      });
    }

    const wavBuffer = Buffer.from(base64Audio, 'base64');

    if (ttsCache.size >= TTS_CACHE_MAX) {
      const oldestKey = ttsCache.keys().next().value;
      if (oldestKey) ttsCache.delete(oldestKey);
    }
    ttsCache.set(cacheKey, wavBuffer);

    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.setHeader('X-TTS-Cache', 'MISS');
    return res.send(wavBuffer);
  } catch (err) {
    console.error('Gemini /api/tts error:', err);
    return res.status(502).json({
      error: 'Natural voice generation failed; falling back to device voice.',
    });
  }
});

app.post('/api/analyze', async (req, res) => {
  const parsed = analyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid analysis request payload.',
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return res.status(503).json({
      error:
        'AI second opinion is not configured in this environment. Configure GEMINI_API_KEY in Secrets to enable contextual Gemini evaluations; transparent JavaScript rules remain fully active.',
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const { content, contentType, automatedScore, triggeredRuleIds } = parsed.data;
    const model = 'gemini-4-hydrogen';

    const response = await ai.models.generateContent({
      model,
      contents: [
        `Channel: ${contentType}`,
        `Automated JS Rule Score: ${automatedScore}/100`,
        `Triggered JS Rules: ${triggeredRuleIds.join(', ') || 'None'}`,
        `Message Content:\n${content}`,
      ].join('\n\n'),
      config: {
        systemInstruction:
          'You are a cybersecurity triage analyst helping citizens evaluate whether a flagged message is genuine fraud or a possible false positive caused by surface keyword rules. Keep your response concise (under 90 words), neutral, and practical. Never advise clicking unknown links or sharing OTP/PIN.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            assessment: {
              type: Type.STRING,
              description: 'Concise plain-language contextual assessment distinguishing real scam risk from possible false positive.',
            },
            falsePositiveLikelihood: {
              type: Type.STRING,
              enum: ['Low', 'Moderate', 'High'],
            },
            keySignals: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            recommendedVerification: {
              type: Type.STRING,
              description: 'Single concrete safe verification step for the user or reviewer.',
            },
          },
          required: [
            'assessment',
            'falsePositiveLikelihood',
            'keySignals',
            'recommendedVerification',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return res.status(502).json({
        error: 'Received an empty response from the AI service.',
      });
    }

    const parsedJson = JSON.parse(rawText);
    return res.json({
      ...parsedJson,
      model,
    });
  } catch (err) {
    console.error('Gemini /api/analyze error:', err);
    return res.status(502).json({
      error:
        'AI second opinion could not be completed at this moment. Transparent JavaScript rule analysis remains available.',
    });
  }
});

const coachRequestSchema = z.object({
  xp: z.number().min(0),
  level: z.number().min(1),
  completedChallengesCount: z.number().min(0),
  dimensions: z.object({
    knowledge: z.number().min(0).max(100).nullable(),
    recognition: z.number().min(0).max(100).nullable(),
    decision: z.number().min(0).max(100).nullable(),
  }),
  topicPerformance: z.array(
    z.object({
      topic: z.string(),
      score: z.number().min(0).max(100).nullable(),
      attempts: z.number().min(0),
    })
  ),
  repeatedMistakes: z.array(z.string()).max(10),
  userQuestion: z.string().max(400).optional(),
});

app.post('/api/coach', async (req, res) => {
  const parsed = coachRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid coaching request payload.',
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return res.status(503).json({
      error:
        'AI Personal Cybersecurity Coach requires GEMINI_API_KEY in Secrets. Your real local Cyber Safety Profile and deterministic recommendations below remain fully active.',
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const data = parsed.data;
    const model = 'gemini-4-hydrogen';

    const summaryPrompt = [
      `Learner Level: ${data.level} (${data.xp} XP, ${data.completedChallengesCount} completed activities)`,
      `Dimensions -> Knowledge: ${data.dimensions.knowledge ?? 'Not yet tested'}, Recognition: ${data.dimensions.recognition ?? 'Not yet tested'}, Decision-making: ${data.dimensions.decision ?? 'Not yet tested'}`,
      `Topic Scores:\n${data.topicPerformance
        .map((t) => `- ${t.topic}: ${t.score !== null ? `${t.score}% (${t.attempts} attempts)` : 'Not attempted'}`)
        .join('\n')}`,
      `Observed Mistakes:\n${data.repeatedMistakes.length > 0 ? data.repeatedMistakes.map((m) => `- ${m}`).join('\n') : 'None logged yet'}`,
      data.userQuestion?.trim()
        ? `Learner Question: ${data.userQuestion.trim()}`
        : 'Learner Question: Provide a targeted next-step training plan.',
    ].join('\n\n');

    const response = await ai.models.generateContent({
      model,
      contents: summaryPrompt,
      config: {
        systemInstruction:
          'You are CyberShield’s AI Personal Cybersecurity Coach. Analyze ONLY the learner’s demonstrated performance data—never invent scores for untested topics. Highlight gaps between knowing rules (Knowledge) and making safe decisions under pressure (Decision-making). Recommend 2-3 specific CyberShield modules using valid targetModule values: playground, escape, arena, lab, checker, upi, profile. Keep tone encouraging, clear, and concise.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            diagnosis: { type: Type.STRING },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            priorityGaps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            actionPlan: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  targetModule: {
                    type: Type.STRING,
                    enum: ['playground', 'escape', 'arena', 'lab', 'checker', 'upi', 'profile'],
                  },
                  reason: { type: Type.STRING },
                },
                required: ['title', 'targetModule', 'reason'],
              },
            },
          },
          required: ['headline', 'diagnosis', 'strengths', 'priorityGaps', 'actionPlan'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return res.status(502).json({
        error: 'Received an empty response from the AI Coach service.',
      });
    }

    const parsedJson = JSON.parse(rawText);
    return res.json({
      ...parsedJson,
      model,
    });
  } catch (err) {
    console.error('Gemini /api/coach error:', err);
    return res.status(502).json({
      error:
        'AI Personal Cybersecurity Coach could not respond right now. Your deterministic profile insights below remain available.',
    });
  }
});

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4) return true;
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (
      lower === '::1' ||
      lower === '::' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80') ||
      lower.startsWith('::ffff:127.') ||
      lower.startsWith('::ffff:10.') ||
      lower.startsWith('::ffff:192.168.') ||
      lower.startsWith('::ffff:169.254.')
    ) {
      return true;
    }
    return false;
  }
  return true;
}

const verifyUrlSchema = z.object({
  url: z.string().min(3).max(500),
});

app.post('/api/verify-url', async (req, res) => {
  const parsed = verifyUrlSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid URL verification request.' });
  }

  const raw = parsed.data.url.trim();
  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(normalized);
  } catch {
    return res.status(400).json({ error: 'Unable to parse URL hostname.' });
  }

  const hostname = parsedUrl.hostname.toLowerCase();
  const rootDomain = getRootDomain(hostname);
  const isOfficialGov = isOfficialGovernmentHost(hostname);
  const isVerifiedTrusted = isVerifiedTrustedHost(hostname);
  const checkedAt = new Date().toISOString();

  if (
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    (net.isIP(hostname) !== 0 && isPrivateOrReservedIp(hostname))
  ) {
    return res.json({
      url: normalized,
      hostname,
      rootDomain,
      dnsExists: false,
      resolvedIpsCount: 0,
      httpsReachable: false,
      tlsValid: false,
      httpStatus: null,
      isOfficialGov: false,
      isVerifiedTrusted: false,
      status: 'blocked_private_host',
      summary: 'Private or local network host cannot be verified as a public website.',
      checkedAt,
    });
  }

  // Step 1: Live DNS verification
  let resolvedIps: string[] = [];
  try {
    const records = await dns.lookup(hostname, { all: true });
    resolvedIps = records.map((r) => r.address);
  } catch {
    return res.json({
      url: normalized,
      hostname,
      rootDomain,
      dnsExists: false,
      resolvedIpsCount: 0,
      httpsReachable: false,
      tlsValid: false,
      httpStatus: null,
      isOfficialGov,
      isVerifiedTrusted,
      status: 'nonexistent_domain',
      summary: `Live DNS lookup failed (NXDOMAIN): "${hostname}" does not resolve to any active website on the internet. Treat as fake, unregistered, or taken-down.`,
      checkedAt,
    });
  }

  if (resolvedIps.length === 0 || resolvedIps.some((ip) => isPrivateOrReservedIp(ip))) {
    return res.json({
      url: normalized,
      hostname,
      rootDomain,
      dnsExists: true,
      resolvedIpsCount: resolvedIps.length,
      httpsReachable: false,
      tlsValid: false,
      httpStatus: null,
      isOfficialGov: false,
      isVerifiedTrusted: false,
      status: 'blocked_private_host',
      summary: 'Domain resolves to a reserved/private IP address and is not a valid public website.',
      checkedAt,
    });
  }

  // Step 2: Live HTTPS/TLS reachability check (strict timeout, manual redirect)
  let httpsReachable = false;
  let tlsValid = false;
  let httpStatus: number | null = null;
  const httpsTarget = `https://${hostname}${parsedUrl.pathname || '/'}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    try {
      let response = await fetch(httpsTarget, {
        method: 'HEAD',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'CyberShield-URL-Verifier/1.0',
        },
      });
      if (response.status === 405 || response.status === 403) {
        // Some gov portals block HEAD requests; check with lightweight GET headers
        response = await fetch(httpsTarget, {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent': 'CyberShield-URL-Verifier/1.0',
          },
        });
      }
      httpStatus = response.status;
      httpsReachable = true;
      tlsValid = true;
    } finally {
      clearTimeout(timeout);
    }
  } catch {
    httpsReachable = false;
    tlsValid = false;
  }

  if (isOfficialGov) {
    return res.json({
      url: normalized,
      hostname,
      rootDomain,
      dnsExists: true,
      resolvedIpsCount: resolvedIps.length,
      httpsReachable,
      tlsValid,
      httpStatus,
      isOfficialGov: true,
      isVerifiedTrusted: true,
      status: 'verified_official',
      summary: httpsReachable
        ? `Verified Official Government Website (${rootDomain}): Live DNS active and HTTPS TLS handshake succeeded (HTTP ${httpStatus}).`
        : `Verified Official Government Domain (${rootDomain}): Live DNS active under restricted government registry. (Some government firewalls restrict automated HEAD probes.)`,
      checkedAt,
    });
  }

  if (isVerifiedTrusted) {
    return res.json({
      url: normalized,
      hostname,
      rootDomain,
      dnsExists: true,
      resolvedIpsCount: resolvedIps.length,
      httpsReachable,
      tlsValid,
      httpStatus,
      isOfficialGov: false,
      isVerifiedTrusted: true,
      status: 'verified_reachable',
      summary: httpsReachable
        ? `Verified Official Platform (${rootDomain}): Live DNS active and valid HTTPS response (HTTP ${httpStatus}).`
        : `Verified Official Platform (${rootDomain}): Live DNS active under trusted registry.`,
      checkedAt,
    });
  }

  if (!httpsReachable) {
    return res.json({
      url: normalized,
      hostname,
      rootDomain,
      dnsExists: true,
      resolvedIpsCount: resolvedIps.length,
      httpsReachable: false,
      tlsValid: false,
      httpStatus: null,
      isOfficialGov: false,
      isVerifiedTrusted: false,
      status: 'unreachable_or_tls_error',
      summary: `Domain "${hostname}" exists in DNS but failed live HTTPS/TLS verification or timed out. Do not enter credentials or payment info here.`,
      checkedAt,
    });
  }

  return res.json({
    url: normalized,
    hostname,
    rootDomain,
    dnsExists: true,
    resolvedIpsCount: resolvedIps.length,
    httpsReachable: true,
    tlsValid: true,
    httpStatus,
    isOfficialGov: false,
    isVerifiedTrusted: false,
    status: 'unverified_reachable',
    summary: `Website "${hostname}" is live over HTTPS (HTTP ${httpStatus}), but it is NOT an official government or verified major banking domain—still inspect carefully for brand spoofing.`,
    checkedAt,
  });
});

async function startServer() {
  const port = Number(process.env.PORT || 3000);
  const distPath = path.resolve(__dirname, 'dist');
  const hasBuiltDist = fs.existsSync(path.join(distPath, 'index.html'));
  const useViteDevMiddleware =
    process.env.NODE_ENV === 'development' ||
    (!hasBuiltDist && process.env.NODE_ENV !== 'production');

  if (useViteDevMiddleware) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(
      `CyberShield server listening on http://0.0.0.0:${port} (${
        useViteDevMiddleware ? 'dev' : 'production'
      })`
    );
  });
}

startServer();
