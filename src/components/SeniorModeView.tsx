import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  HeartHandshake,
  Loader2,
  MessageSquareWarning,
  PhoneCall,
  ShieldCheck,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { analyzeContentWithRules, extractPrimaryUrl } from '../engine/scamRules';
import { AutomatedScanResult, Language, LiveUrlVerification } from '../types';

interface SeniorModeViewProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onExitSeniorMode: () => void;
}

type SeniorScreen = 'home' | 'check' | 'upi' | 'practice' | 'help';

interface PracticeOption {
  label: Record<Language, string>;
  safe: boolean;
  feedback: Record<Language, string>;
}

interface PracticeScenario {
  id: string;
  title: Record<Language, string>;
  story: Record<Language, string>;
  question: Record<Language, string>;
  options: PracticeOption[];
}

const SENIOR_PRACTICE_SCENARIOS: PracticeScenario[] = [
  {
    id: 'sp-1',
    title: {
      en: 'Phone Call About Blocked Bank Account',
      hi: 'बैंक खाता बंद होने का फ़ोन कॉल',
    },
    story: {
      en: 'A caller says: "I am calling from your bank. Your pension account will be blocked in 1 hour. Tell me the 6-digit OTP that just came to your phone."',
      hi: 'एक अनजान कॉलर कहता है: "मैं आपके बैंक से बोल रहा हूँ। आपका पेंशन खाता 1 घंटे में बंद हो जाएगा। अभी आपके फ़ोन पर आया 6 अंकों का ओटीपी बताइए।"',
    },
    question: {
      en: 'What is the safest thing to do?',
      hi: 'सबसे सुरक्षित कदम क्या होगा?',
    },
    options: [
      {
        label: {
          en: 'Read out the 6-digit OTP quickly so the account is not blocked',
          hi: 'जल्दी से 6 अंकों का ओटीपी बता दें ताकि खाता बंद न हो',
        },
        safe: false,
        feedback: {
          en: 'Be careful! Real bank staff NEVER ask for your OTP on the phone. Sharing an OTP lets scammers take money out of your bank account.',
          hi: 'सावधान रहें! असली बैंक कर्मचारी कभी भी फ़ोन पर ओटीपी नहीं पूछते। ओटीपी बताने से ठग आपके बैंक खाते से पैसे निकाल सकते हैं।',
        },
      },
      {
        label: {
          en: 'Hang up the phone right away and call your bank branch or a family member',
          hi: 'तुरंत फ़ोन काट दें और अपनी बैंक शाखा या परिवार के किसी सदस्य से बात करें',
        },
        safe: true,
        feedback: {
          en: 'Well done! Hanging up stops the scammer. Always check directly with your bank branch or a trusted family member.',
          hi: 'बहुत बढ़िया! फ़ोन काटने से ठग कुछ नहीं कर सकता। हमेशा अपनी बैंक शाखा या परिवार के किसी भरोसेमंद सदस्य से सीधे पूछें।',
        },
      },
    ],
  },
  {
    id: 'sp-2',
    title: {
      en: 'QR Code to Receive Money',
      hi: 'पैसे पाने के लिए क्यूआर कोड स्कैन करना',
    },
    story: {
      en: 'Someone on WhatsApp says: "I want to send you ₹3,000 refund. Please scan this QR code and enter your UPI PIN to receive the money."',
      hi: 'व्हाट्सएप पर कोई कहता है: "मैं आपको 3,000 रुपये का रिफंड भेज रहा हूँ। पैसे पाने के लिए यह क्यूआर कोड स्कैन करें और अपना यूपीआई पिन डालें।"',
    },
    question: {
      en: 'Should you scan the QR code and enter your UPI PIN?',
      hi: 'क्या आपको क्यूआर कोड स्कैन करके यूपीआई पिन डालना चाहिए?',
    },
    options: [
      {
        label: {
          en: 'No — you NEVER enter a UPI PIN or scan a QR code to receive money',
          hi: 'नहीं — पैसे पाने के लिए कभी भी क्यूआर कोड स्कैन नहीं करते और न ही यूपीआई पिन डालते हैं',
        },
        safe: true,
        feedback: {
          en: 'Correct! Entering your UPI PIN always sends money OUT of your account. To receive money, you never need to enter a PIN.',
          hi: 'बिल्कुल सही! यूपीआई पिन डालने से हमेशा आपके खाते से पैसे कटते हैं। पैसे मिलने के लिए कभी पिन डालने की ज़रूरत नहीं होती।',
        },
      },
      {
        label: {
          en: 'Yes — entering the PIN helps the refund reach my bank faster',
          hi: 'हाँ — पिन डालने से रिफंड जल्दी मेरे बैंक खाते में आ जाएगा',
        },
        safe: false,
        feedback: {
          en: 'Stop! Entering your UPI PIN will take ₹3,000 OUT of your account instead of giving you money. Never enter your PIN to receive money.',
          hi: 'रुकिए! यूपीआई पिन डालने से पैसे आने के बजाय आपके खाते से 3,000 रुपये कट जाएँगे। पैसे पाने के लिए कभी पिन न डालें।',
        },
      },
    ],
  },
  {
    id: 'sp-3',
    title: {
      en: 'Electricity Bill Disconnection SMS',
      hi: 'बिजली कनेक्शन कटने का एसएमएस',
    },
    story: {
      en: 'You get an SMS from an unknown mobile number: "Your electricity will be cut tonight at 9 PM. Click http://pay-bill-now.xyz immediately."',
      hi: 'एक अनजान मोबाइल नंबर से एसएमएस आता है: "आज रात 9 बजे आपकी बिजली काट दी जाएगी। तुरंत http://pay-bill-now.xyz लिंक पर क्लिक करें।"',
    },
    question: {
      en: 'What should you do with this message?',
      hi: 'इस संदेश के साथ आपको क्या करना चाहिए?',
    },
    options: [
      {
        label: {
          en: 'Do not click the link. Delete the message or check your official electricity bill paper/app',
          hi: 'लिंक पर क्लिक न करें। संदेश हटा दें और अपने असली बिजली बिल या ऐप से जाँच करें',
        },
        safe: true,
        feedback: {
          en: 'Great job! Scammers create fear about cutting power tonight so you click fake links. Always check your real bill or ask family.',
          hi: 'शाबाश! ठग बिजली कटने का डर दिखाते हैं ताकि आप नकली लिंक पर क्लिक करें। हमेशा अपना असली बिल देखें या परिवार से पूछें।',
        },
      },
      {
        label: {
          en: 'Click the link and enter your debit card number right away',
          hi: 'लिंक पर क्लिक करें और तुरंत अपना डेबिट कार्ड नंबर भरें',
        },
        safe: false,
        feedback: {
          en: 'Danger! That link ends in .xyz and is a fake website made to steal your debit card details.',
          hi: 'खतरा! यह .xyz वाला लिंक एक नकली वेबसाइट है जो आपके डेबिट कार्ड की जानकारी चुराने के लिए बनाई गई है।',
        },
      },
    ],
  },
];

const UPI_RULES = [
  {
    id: 'rule-1',
    num: { en: 'Rule 1', hi: 'नियम 1' },
    title: {
      en: 'Never enter your UPI PIN to RECEIVE money',
      hi: 'पैसे पाने के लिए कभी अपना यूपीआई पिन न डालें',
    },
    body: {
      en: 'Your UPI PIN is ONLY for paying money out. If anyone asks you to scan a QR code or enter your PIN to receive a refund, cashback, or prize, it is 100% a scam.',
      hi: 'आपका यूपीआई पिन केवल पैसे भेजने के लिए होता है। अगर कोई रिफंड, कैशबैक या इनाम के नाम पर क्यूआर कोड स्कैन करने या पिन डालने को कहे, तो यह 100 प्रतिशत ठगी है।',
    },
  },
  {
    id: 'rule-2',
    num: { en: 'Rule 2', hi: 'नियम 2' },
    title: {
      en: 'Never share an OTP on a phone call',
      hi: 'फ़ोन कॉल पर कभी भी ओटीपी न बताएँ',
    },
    body: {
      en: 'No bank officer, government official, police officer, or electricity worker will EVER ask for your 6-digit OTP or ATM PIN. Hang up immediately.',
      hi: 'कोई भी बैंक अधिकारी, सरकारी अफसर, पुलिस या बिजली कर्मचारी कभी भी आपका 6 अंकों का ओटीपी या एटीएम पिन नहीं पूछता। तुरंत फ़ोन काट दें।',
    },
  },
  {
    id: 'rule-3',
    num: { en: 'Rule 3', hi: 'नियम 3' },
    title: {
      en: 'Never trust helpline numbers from Google search',
      hi: 'गूगल सर्च से मिले हेल्पलाइन नंबर पर भरोसा न करें',
    },
    body: {
      en: 'Scammers put fake customer-care numbers online. Always use the phone number printed on the back of your bank card or ask a family member.',
      hi: 'ठग इंटरनेट पर नकली कस्टमर केयर नंबर डाल देते हैं। हमेशा अपने बैंक कार्ड के पीछे छपा नंबर इस्तेमाल करें या परिवार के किसी सदस्य से पूछें।',
    },
  },
];

function splitIntoChunks(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const rawParts = cleaned
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (rawParts.length <= 1) return [cleaned];

  const chunks: string[] = [];
  let current = '';
  for (const part of rawParts) {
    if (current && current.length + part.length + 1 > 180) {
      chunks.push(current);
      current = part;
    } else {
      current = current ? `${current} ${part}` : part;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return w.AudioContext || w.webkitAudioContext || null;
}

function pickBestBrowserVoice(
  voices: SpeechSynthesisVoice[],
  lang: Language
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  if (lang === 'hi') {
    return (
      voices.find((v) => v.lang.toLowerCase() === 'hi-in') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
      voices.find((v) => v.name.toLowerCase().includes('hindi')) ||
      null
    );
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase() === 'en-gb') ||
    voices.find((v) => v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices[0] ||
    null
  );
}

export const SeniorModeView: React.FC<SeniorModeViewProps> = ({
  language,
  onChangeLanguage,
  onExitSeniorMode,
}) => {
  const [screen, setScreen] = useState<SeniorScreen>('home');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [slowVoice, setSlowVoice] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [loadingVoice, setLoadingVoice] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState<string | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [checkingMessage, setCheckingMessage] = useState(false);

  // Simple Message Checker state
  const [messageText, setMessageText] = useState('');
  const [scanResult, setScanResult] = useState<AutomatedScanResult | null>(null);

  // Easy Practice state
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [chosenOption, setChosenOption] = useState<number | null>(null);

  // Voice engine refs (AudioContext stays permanently unlocked after first click,
  // avoiding Chrome/Safari 5-second gesture expiry after async TTS fetches)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const wavBufferCacheRef = useRef<Map<string, ArrayBuffer>>(new Map());

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Load browser speech synthesis voices reliably (Chrome loads asynchronously)
  useEffect(() => {
    if (!speechSupported) return;
    const syncVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        voicesRef.current = list;
      }
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, [speechSupported]);

  // Synchronously create & resume AudioContext inside a user click gesture
  const unlockAudioContext = useCallback((): AudioContext | null => {
    const AudioCtx = getAudioContextConstructor();
    if (!AudioCtx) return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {
        // Handled at playback time
      });
    }
    return audioCtxRef.current;
  }, []);

  const stopSpeaking = useCallback(() => {
    requestIdRef.current += 1;
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (speechTimerRef.current !== null) {
      window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = null;
    }
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.onended = null;
        audioSourceRef.current.stop();
        audioSourceRef.current.disconnect();
      } catch {
        // Ignore already-stopped source errors
      }
      audioSourceRef.current = null;
    }
    if (htmlAudioRef.current) {
      htmlAudioRef.current.onended = null;
      htmlAudioRef.current.onerror = null;
      htmlAudioRef.current.pause();
      htmlAudioRef.current.currentTime = 0;
      htmlAudioRef.current = null;
    }
    if (speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel errors
      }
    }
    utteranceRef.current = null;
    setLoadingVoice(false);
    setSpeaking(false);
    setCurrentTranscript(null);
  }, [speechSupported]);

  // Cleanup audio and AudioContext on unmount
  useEffect(() => {
    const cache = wavBufferCacheRef.current;
    return () => {
      stopSpeaking();
      cache.clear();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [stopSpeaking]);

  const speakWithBrowserFallback = useCallback(
    (text: string, reqId: number, targetLang: Language, isSlow: boolean) => {
      if (!speechSupported) {
        setLoadingVoice(false);
        setSpeaking(false);
        setVoiceNotice(
          targetLang === 'hi'
            ? 'इस ब्राउज़र में ऑफ़लाइन आवाज़ उपलब्ध नहीं है। आप ऊपर बड़े अक्षरों में निर्देश पढ़ सकते हैं।'
            : 'Offline device voice is not available on this browser. You can read the guided text shown above.'
        );
        return;
      }

      const synth = window.speechSynthesis;
      const voices = voicesRef.current.length ? voicesRef.current : synth.getVoices();
      if (voices.length > 0) voicesRef.current = voices;
      const chosenVoice = pickBestBrowserVoice(voices, targetLang);

      // Most desktops lack a local Hindi voice; avoid silent Devanagari failures
      if (targetLang === 'hi' && !chosenVoice) {
        setLoadingVoice(false);
        setSpeaking(false);
        setVoiceNotice(
          'हिन्दी आवाज़ अभी लोड नहीं हो सकी। कृपया इंटरनेट कनेक्शन जाँचें और "इस स्क्रीन को सुनें" बटन दोबारा दबाएँ।'
        );
        return;
      }

      const chunks = splitIntoChunks(text);
      if (chunks.length === 0) {
        setLoadingVoice(false);
        setSpeaking(false);
        return;
      }

      try {
        synth.cancel();
        if (synth.paused) synth.resume();
      } catch {
        // Ignore
      }

      const speakChunk = (index: number) => {
        if (requestIdRef.current !== reqId) return;
        if (index >= chunks.length) {
          utteranceRef.current = null;
          setLoadingVoice(false);
          setSpeaking(false);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = chosenVoice?.lang || (targetLang === 'hi' ? 'hi-IN' : 'en-IN');
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }
        utterance.rate = isSlow ? 0.85 : 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        utteranceRef.current = utterance;

        utterance.onstart = () => {
          if (requestIdRef.current !== reqId) return;
          setLoadingVoice(false);
          setSpeaking(true);
          setVoiceNotice(null);
        };

        utterance.onend = () => {
          if (requestIdRef.current !== reqId) return;
          speakChunk(index + 1);
        };

        utterance.onerror = (evt) => {
          if (requestIdRef.current !== reqId) return;
          if (evt.error === 'canceled' || evt.error === 'interrupted') return;
          utteranceRef.current = null;
          setLoadingVoice(false);
          setSpeaking(false);
          setVoiceNotice(
            targetLang === 'hi'
              ? 'हिन्दी आवाज़ चलाने में समस्या आई। कृपया वॉल्यूम जाँचें और दोबारा दबाएँ।'
              : 'Could not play voice on this browser. Please check your device volume or tap Listen again.'
          );
        };

        try {
          if (synth.paused) synth.resume();
          synth.speak(utterance);
        } catch {
          setLoadingVoice(false);
          setSpeaking(false);
        }
      };

      speechTimerRef.current = window.setTimeout(() => {
        speechTimerRef.current = null;
        if (requestIdRef.current !== reqId) return;
        setLoadingVoice(false);
        setSpeaking(true);
        speakChunk(0);
      }, 60);
    },
    [speechSupported]
  );

  const speakText = useCallback(
    async (text: string, overrideLang?: Language) => {
      const targetLang = overrideLang ?? language;
      const trimmed = text.trim();
      if (!trimmed) return;

      // Unlock AudioContext synchronously inside the user's click event!
      const unlockedCtx = unlockAudioContext();

      stopSpeaking();
      const reqId = requestIdRef.current;
      setVoiceNotice(null);
      setCurrentTranscript(trimmed);
      setLoadingVoice(true);

      const cacheKey = `${targetLang}:${trimmed}`;

      const playWavArrayBuffer = async (wavBytes: ArrayBuffer): Promise<boolean> => {
        if (requestIdRef.current !== reqId) return true;

        // Primary: Web Audio API (immune to 5-second user-gesture expiration in Chrome/Safari/iframes)
        if (unlockedCtx && unlockedCtx.state !== 'closed') {
          try {
            if (unlockedCtx.state === 'suspended') {
              await unlockedCtx.resume();
            }
            const audioBuffer = await unlockedCtx.decodeAudioData(wavBytes.slice(0));
            if (requestIdRef.current !== reqId) return true;

            const source = unlockedCtx.createBufferSource();
            source.buffer = audioBuffer;
            source.playbackRate.value = slowVoice ? 0.9 : 1.0;
            source.connect(unlockedCtx.destination);
            audioSourceRef.current = source;

            return await new Promise<boolean>((resolve) => {
              source.onended = () => {
                if (audioSourceRef.current === source) {
                  audioSourceRef.current = null;
                }
                if (requestIdRef.current === reqId) {
                  setSpeaking(false);
                }
                resolve(true);
              };

              setLoadingVoice(false);
              setSpeaking(true);
              setVoiceNotice(null);
              source.start(0);
            });
          } catch {
            // Fall through to HTMLAudioElement attempt
          }
        }

        // Secondary: HTMLAudioElement playback
        if (requestIdRef.current !== reqId) return true;
        const blobUrl = URL.createObjectURL(new Blob([wavBytes], { type: 'audio/wav' }));
        return new Promise<boolean>((resolve) => {
          const audio = new Audio(blobUrl);
          audio.playbackRate = slowVoice ? 0.9 : 1.0;
          htmlAudioRef.current = audio;

          const cleanupUrl = () => URL.revokeObjectURL(blobUrl);

          audio.onplay = () => {
            if (requestIdRef.current !== reqId) return;
            setLoadingVoice(false);
            setSpeaking(true);
            setVoiceNotice(null);
          };

          audio.onended = () => {
            cleanupUrl();
            if (htmlAudioRef.current === audio) htmlAudioRef.current = null;
            if (requestIdRef.current === reqId) setSpeaking(false);
            resolve(true);
          };

          audio.onerror = () => {
            cleanupUrl();
            if (htmlAudioRef.current === audio) htmlAudioRef.current = null;
            resolve(false);
          };

          audio
            .play()
            .then(() => {
              if (requestIdRef.current !== reqId) {
                audio.pause();
                cleanupUrl();
                resolve(true);
              }
            })
            .catch(() => {
              cleanupUrl();
              if (htmlAudioRef.current === audio) htmlAudioRef.current = null;
              resolve(false);
            });
        });
      };

      // 1) Instant replay from client WAV cache if previously generated
      const cachedWav = wavBufferCacheRef.current.get(cacheKey);
      if (cachedWav) {
        const played = await playWavArrayBuffer(cachedWav);
        if (played || requestIdRef.current !== reqId) return;
      }

      // 2) Fetch Natural Hindi/English WAV from server (/api/tts) with 1 retry on transient error
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        let wavBytes: ArrayBuffer | null = null;
        for (let attempt = 0; attempt < 2; attempt += 1) {
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: trimmed,
              language: targetLang,
              slow: slowVoice,
            }),
            signal: controller.signal,
          });

          if (requestIdRef.current !== reqId) return;

          if (res.ok) {
            const contentType = res.headers.get('content-type') || '';
            if (contentType.includes('audio/')) {
              const buf = await res.arrayBuffer();
              if (buf.byteLength > 44) {
                wavBytes = buf;
                break;
              }
            }
          }
          if (res.status === 400 || res.status === 503) break;
        }

        if (wavBytes && requestIdRef.current === reqId) {
          if (wavBufferCacheRef.current.size >= 32) {
            const firstKey = wavBufferCacheRef.current.keys().next().value;
            if (firstKey) wavBufferCacheRef.current.delete(firstKey);
          }
          wavBufferCacheRef.current.set(cacheKey, wavBytes);
          const played = await playWavArrayBuffer(wavBytes);
          if (played || requestIdRef.current !== reqId) return;
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError' || requestIdRef.current !== reqId) {
          return;
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }

      // 3) Seamless fallback to hardened browser Web Speech API
      if (requestIdRef.current === reqId) {
        speakWithBrowserFallback(trimmed, reqId, targetLang, slowVoice);
      }
    },
    [language, slowVoice, speakWithBrowserFallback, stopSpeaking, unlockAudioContext]
  );

  const handleSwitchLanguage = (nextLang: Language) => {
    if (nextLang === language) return;
    stopSpeaking();
    onChangeLanguage(nextLang);
    if (voiceEnabled) {
      const greeting =
        nextLang === 'hi'
          ? 'नमस्ते! अब हिन्दी आवाज़ मार्गदर्शन चालू है।'
          : 'Hello! English voice guidance is now active.';
      void speakText(greeting, nextLang);
    }
  };

  const currentPractice = SENIOR_PRACTICE_SCENARIOS[practiceIdx];

  const getCurrentScreenGuideText = (): string => {
    if (screen === 'home') {
      return language === 'hi'
        ? 'साइबरशील्ड वरिष्ठ नागरिक मोड में आपका स्वागत है। नीचे दिए गए चार बड़े बटनों में से कोई एक चुनें: पहला, संदेश या लिंक जाँचें। दूसरा, सुरक्षित यूपीआई और बैंक नियम। तीसरा, आसान सुरक्षा अभ्यास। और चौथा, आपातकालीन 1930 सहायता।'
        : 'Welcome to CyberShield Senior Citizen Mode. Choose one of the four big buttons below: 1, Check a Message or Link. 2, Safe UPI and Bank Rules. 3, Easy Safety Practice. Or 4, Emergency 1930 Help.';
    }
    if (screen === 'check') {
      return language === 'hi'
        ? 'संदिग्ध संदेश या लिंक जाँचें। नीचे बड़े डिब्बे में कोई भी एसएमएस, व्हाट्सएप संदेश या वेबसाइट लिंक चिपकाएँ, या उदाहरण बटन दबाएँ, फिर अभी जाँचें पर क्लिक करें।'
        : 'Check a suspicious message or link. Paste any SMS, WhatsApp message, or website link into the large box below, or tap one of the example buttons, then press Check This Message Now.';
    }
    if (screen === 'upi') {
      return language === 'hi'
        ? 'सुरक्षित बैंकिंग और यूपीआई के तीन सुनहरे नियम। नियम 1: पैसे पाने के लिए कभी अपना यूपीआई पिन न डालें। नियम 2: फ़ोन कॉल पर कभी ओटीपी न बताएँ। नियम 3: गूगल सर्च से मिले नकली हेल्पलाइन नंबर पर भरोसा न करें।'
        : 'Three golden rules for safe banking and UPI. Rule 1: Never enter your UPI PIN to receive money. Rule 2: Never share an OTP on a phone call. Rule 3: Never trust helpline numbers from Google search.';
    }
    if (screen === 'practice') {
      return `${currentPractice.title[language]}. ${currentPractice.story[language]} ${currentPractice.question[language]}`;
    }
    return language === 'hi'
      ? 'शांत रहें। यदि आपके बैंक या यूपीआई खाते से पैसे कट गए हैं, तो ये चार कदम उठाएँ। कदम 1: तुरंत राष्ट्रीय साइबर अपराध हेल्पलाइन 1 9 3 0 पर कॉल करें। कदम 2: अपने बैंक को बताकर कार्ड या खाता ब्लॉक करवाएँ। कदम 3: ठग का एसएमएस, व्हाट्सएप चैट और नंबर न हटाएँ। कदम 4: पैसे वापस दिलाने के नाम पर किसी को कोई शुल्क न दें।'
      : 'Stay calm. If money was stolen from your bank or UPI account, follow these four steps. Step 1: Call the National Cybercrime Helpline 1 9 3 0 immediately. Step 2: Call your bank branch to block your card or account. Step 3: Keep screenshots of the SMS and caller phone number as proof. Step 4: Never pay any money to someone promising to recover your lost funds.';
  };

  const handleNavigate = (next: SeniorScreen, introVoice: Record<Language, string>) => {
    setScreen(next);
    if (voiceEnabled) {
      void speakText(introVoice[language]);
    }
  };

  const handleCheckMessage = async () => {
    if (!messageText.trim()) return;
    setCheckingMessage(true);
    let res = analyzeContentWithRules(messageText, 'url');
    const extracted = extractPrimaryUrl(messageText, 'url');

    if (extracted) {
      try {
        const apiRes = await fetch('/api/verify-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: extracted.normalizedUrl }),
        });
        if (apiRes.ok) {
          const live = (await apiRes.json()) as LiveUrlVerification;
          if (live.status === 'nonexistent_domain') {
            res = {
              ...res,
              score: Math.min(100, Math.max(res.score + 55, 80)),
              verdict: 'High Risk',
              summary:
                language === 'hi'
                  ? `चेतावनी: वेबसाइट "${live.hostname}" असली इंटरनेट पर मौजूद नहीं है। यह नकली हो सकती है।`
                  : `Warning: The website "${live.hostname}" does not exist on the real internet. It is likely fake.`,
              recommendedAction:
                language === 'hi'
                  ? 'इस लिंक पर बिल्कुल क्लिक न करें और कोई भी ओटीपी, यूपीआई पिन या बैंक जानकारी न दें।'
                  : 'Do NOT click this link or share any OTP, UPI PIN, or bank details.',
            };
          } else if (
            (live.status === 'verified_official' || live.status === 'verified_reachable') &&
            res.domainInfo?.isStandaloneUrl &&
            res.domainInfo.protocol !== 'http'
          ) {
            res = {
              ...res,
              score: 0,
              verdict: 'Safe',
              summary: live.isOfficialGov
                ? language === 'hi'
                  ? `सत्यापित आधिकारिक सरकारी वेबसाइट (${live.rootDomain})। यह सुरक्षित है।`
                  : `Verified Official Government Website (${live.rootDomain}). Safe to visit.`
                : language === 'hi'
                  ? `सत्यापित आधिकारिक वेबसाइट (${live.rootDomain})। यह सुरक्षित है।`
                  : `Verified Official Website (${live.rootDomain}). Safe to visit.`,
            };
          }
        }
      } catch {
        // Fallback to local rule result
      }
    }

    setCheckingMessage(false);
    setScanResult(res);

    if (voiceEnabled) {
      const verdictSpeech =
        res.score >= 70
          ? language === 'hi'
            ? 'खतरा! यह संदेश या वेबसाइट नकली या ठगी लग रही है। किसी भी लिंक पर क्लिक न करें, ओटीपी न बताएँ और पैसे न भेजें।'
            : 'Danger! This message or website looks fake or like a scam. Do not click any link, do not share any OTP, and do not send money.'
          : res.score >= 45
            ? language === 'hi'
              ? 'कृपया सावधान रहें। इस संदेश में चेतावनी के संकेत हैं। कोई भी कदम उठाने से पहले परिवार या बैंक शाखा से पुष्टि करें।'
              : 'Please be careful. This message has warning signs. Confirm with a trusted family member or your bank branch before taking action.'
            : res.score === 0 && res.domainInfo?.authority === 'official_government'
              ? language === 'hi'
                ? 'अच्छी खबर। यह एक सत्यापित आधिकारिक सरकारी वेबसाइट है और सुरक्षित है।'
                : 'Good news. This is a verified official government website and is safe.'
              : language === 'hi'
                ? 'इस संदेश में कोई स्पष्ट ठगी का संकेत नहीं मिला। फिर भी सावधान रहें और कभी किसी को ओटीपी या पिन न बताएँ।'
                : 'No obvious scam words were found. Still be careful and never share your OTP or PIN with anyone.';
      void speakText(verdictSpeech);
    }
  };

  const isAudioActive = speaking || loadingVoice;

  return (
    <div className="studio-canvas-bg min-h-screen text-[#0B1020]">
      {/* Large Friendly Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-900/10 bg-white/95 px-4 py-4 shadow-xs backdrop-blur sm:px-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="warp-mesh-solar flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold leading-tight text-[#0B1020]">
                {language === 'hi'
                  ? 'साइबरशील्ड · वरिष्ठ नागरिक मोड'
                  : 'CyberShield · Senior Citizen Mode'}
              </div>
              <p className="text-sm text-slate-600">
                {language === 'hi'
                  ? 'बड़े अक्षर, सरल भाषा और स्पष्ट आवाज़ मार्गदर्शन'
                  : 'Large text, simple words, and clear voice guidance'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (isAudioActive) {
                  stopSpeaking();
                } else {
                  void speakText(getCurrentScreenGuideText());
                }
              }}
              className={`inline-flex min-h-[52px] items-center gap-2 rounded-xl px-5 py-3 text-base font-bold shadow-xs transition-colors ${
                isAudioActive
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-[#0B1020] text-white hover:bg-slate-800'
              }`}
            >
              {loadingVoice ? (
                <Loader2 className="h-5 w-5 animate-spin text-[#71DCFF]" />
              ) : speaking ? (
                <VolumeX className="h-5 w-5" />
              ) : (
                <Volume2 className="h-5 w-5 text-[#71DCFF]" />
              )}
              <span>
                {loadingVoice
                  ? language === 'hi'
                    ? 'आवाज़ तैयार हो रही है...'
                    : 'Preparing Voice...'
                  : speaking
                    ? language === 'hi'
                      ? 'आवाज़ रोकें'
                      : 'Stop Voice'
                    : language === 'hi'
                      ? 'इस स्क्रीन को सुनें'
                      : 'Listen to Guide'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchLanguage(language === 'en' ? 'hi' : 'en')}
              className="min-h-[52px] rounded-xl border-2 border-slate-900/15 bg-white px-4 py-3 text-base font-semibold text-[#0B1020] hover:border-[#0B1020]"
            >
              {language === 'en' ? 'हिन्दी में बदलें' : 'Switch to English'}
            </button>

            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onExitSeniorMode();
              }}
              className="min-h-[52px] rounded-xl border-2 border-slate-900/15 bg-[#F4F5F7] px-4 py-3 text-base font-semibold text-slate-700 hover:border-[#0B1020] hover:text-[#0B1020]"
            >
              {language === 'hi' ? 'बाहर निकलें' : 'Exit Senior Mode'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-8">
        {/* Voice Settings Strip */}
        <div className="space-y-4 rounded-2xl border-2 border-slate-900/15 bg-white px-6 py-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-lg text-[#0B1020]">
              <Volume2 className="h-6 w-6 shrink-0 text-blue-700" />
              <span>
                {language === 'hi' ? 'आवाज़ मार्गदर्शन: ' : 'Voice Guidance: '}
                <strong className={voiceEnabled ? 'text-emerald-700' : 'text-slate-500'}>
                  {voiceEnabled
                    ? language === 'hi'
                      ? 'हिन्दी चालू'
                      : 'English ON'
                    : language === 'hi'
                      ? 'बंद (OFF)'
                      : 'OFF'}
                </strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Direct Voice Language Selector */}
              <div className="inline-flex rounded-xl border-2 border-slate-900/15 bg-[#F4F5F7] p-1">
                <button
                  type="button"
                  onClick={() => handleSwitchLanguage('en')}
                  className={`min-h-[42px] rounded-lg px-4 py-1.5 text-base font-semibold transition-colors ${
                    language === 'en'
                      ? 'bg-[#0B1020] text-white'
                      : 'text-slate-700 hover:text-[#0B1020]'
                  }`}
                >
                  English Voice
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchLanguage('hi')}
                  className={`min-h-[42px] rounded-lg px-4 py-1.5 text-base font-semibold transition-colors ${
                    language === 'hi'
                      ? 'bg-[#0B1020] text-white'
                      : 'text-slate-700 hover:text-[#0B1020]'
                  }`}
                >
                  हिन्दी आवाज़
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (voiceEnabled) stopSpeaking();
                  setVoiceEnabled((prev) => !prev);
                }}
                className="min-h-[48px] rounded-xl border-2 border-slate-900/15 bg-white px-4 py-2 text-base font-semibold text-[#0B1020] hover:border-[#0B1020]"
              >
                {voiceEnabled
                  ? language === 'hi'
                    ? 'आवाज़ बंद करें'
                    : 'Turn Voice Off'
                  : language === 'hi'
                    ? 'आवाज़ चालू करें'
                    : 'Turn Voice On'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextSlow = !slowVoice;
                  setSlowVoice(nextSlow);
                  if (audioSourceRef.current) {
                    audioSourceRef.current.playbackRate.value = nextSlow ? 0.9 : 1.0;
                  }
                  if (htmlAudioRef.current) {
                    htmlAudioRef.current.playbackRate = nextSlow ? 0.9 : 1.0;
                  }
                }}
                className="min-h-[48px] rounded-xl border-2 border-slate-900/15 bg-white px-4 py-2 text-base font-semibold text-[#0B1020] hover:border-[#0B1020]"
              >
                {language === 'hi'
                  ? `गति: ${slowVoice ? 'धीमी और स्पष्ट' : 'सामान्य'}`
                  : `Speed: ${slowVoice ? 'Slow & Clear' : 'Normal'}`}
              </button>
            </div>
          </div>

          {/* Live Read-Along Voice Caption Banner */}
          {currentTranscript && (isAudioActive || voiceNotice) && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-blue-600/35 bg-blue-50 px-5 py-4">
              <div className="min-w-[240px] flex-1 space-y-1">
                <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-blue-800">
                  {loadingVoice ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                  <span>
                    {loadingVoice
                      ? language === 'hi'
                        ? 'आवाज़ तैयार हो रही है...'
                        : 'Preparing voice guidance...'
                      : language === 'hi'
                        ? 'अभी बोल रहा है (साथ पढ़ें):'
                        : 'Speaking now (Read along):'}
                  </span>
                </div>
                <p className="text-lg font-medium leading-relaxed text-[#0B1020]">
                  {currentTranscript}
                </p>
              </div>
              {isAudioActive && (
                <button
                  type="button"
                  onClick={stopSpeaking}
                  className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-base font-bold text-white hover:bg-rose-700"
                >
                  <VolumeX className="h-5 w-5" />
                  <span>{language === 'hi' ? 'रोकें' : 'Stop'}</span>
                </button>
              )}
            </div>
          )}

          {voiceNotice && (
            <div className="rounded-xl border-2 border-amber-500/40 bg-amber-50 px-4 py-3 text-base font-medium text-amber-950">
              {voiceNotice}
            </div>
          )}
        </div>

        {/* Back to Senior Home Button */}
        {screen !== 'home' && (
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setScreen('home');
            }}
            className="inline-flex min-h-[54px] items-center gap-2.5 rounded-xl border-2 border-slate-900/15 bg-white px-5 py-3 text-lg font-semibold text-[#0B1020] shadow-xs hover:border-[#0B1020]"
          >
            <ArrowLeft className="h-5 w-5 text-blue-700" />
            <span>{language === 'hi' ? 'मुख्य मेनू पर वापस जाएँ' : 'Back to Main Menu'}</span>
          </button>
        )}

        {/* HOME HUB */}
        {screen === 'home' && (
          <section className="space-y-6">
            <div className="space-y-2">
              <h1 className="font-display text-3xl font-bold text-[#0B1020] sm:text-4xl">
                {language === 'hi'
                  ? 'नमस्ते! आज हम आपकी क्या मदद करें?'
                  : 'Hello! How can CyberShield help you today?'}
              </h1>
              <p className="text-xl leading-relaxed text-slate-700">
                {language === 'hi'
                  ? 'नीचे किसी भी बड़े बटन को दबाएँ। निर्देश सुनने के लिए किसी भी स्क्रीन पर "सुनें" बटन दबा सकते हैं।'
                  : 'Tap any large button below. You can also press "Listen" on any screen to hear instructions out loud.'}
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  handleNavigate('check', {
                    en: 'Check a Message or Link. Paste a suspicious SMS, WhatsApp message, or website link in the box and press Check This Message Now.',
                    hi: 'संदेश या लिंक जाँचें। नीचे डिब्बे में संदिग्ध एसएमएस, व्हाट्सएप संदेश या वेबसाइट लिंक डालें और अभी जाँचें दबाएँ।',
                  })
                }
                className="flex min-h-[200px] flex-col overflow-hidden rounded-2xl border-2 border-slate-900/15 bg-white text-left shadow-xs transition-all hover:border-blue-700 hover:shadow-md"
              >
                <div className="warp-mesh-sapphire h-2 w-full" aria-hidden="true" />
                <div className="flex flex-1 flex-col items-start justify-between p-7">
                  <MessageSquareWarning className="h-11 w-11 text-blue-700" />
                  <div className="mt-4">
                    <div className="text-2xl font-bold text-[#0B1020]">
                      {language === 'hi'
                        ? '1. संदेश या लिंक जाँचें'
                        : '1. Check a Message or Link'}
                    </div>
                    <p className="mt-2 text-lg text-slate-700">
                      {language === 'hi'
                        ? 'समझ नहीं आ रहा कि एसएमएस, व्हाट्सएप या वेबसाइट असली है या नकली? यहाँ सुरक्षित जाँचें।'
                        : 'Not sure if an SMS, WhatsApp message, or website is real? Check it safely here.'}
                    </p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleNavigate('upi', {
                    en: 'Safe UPI and Bank Rules. Remember the golden rule: you never enter a UPI PIN or scan a QR code to receive money.',
                    hi: 'सुरक्षित यूपीआई और बैंक नियम। सबसे ज़रूरी नियम याद रखें: पैसे पाने के लिए कभी यूपीआई पिन नहीं डालते और न ही क्यूआर कोड स्कैन करते हैं।',
                  })
                }
                className="flex min-h-[200px] flex-col overflow-hidden rounded-2xl border-2 border-slate-900/15 bg-white text-left shadow-xs transition-all hover:border-emerald-700 hover:shadow-md"
              >
                <div className="warp-mesh-orchid h-2 w-full" aria-hidden="true" />
                <div className="flex flex-1 flex-col items-start justify-between p-7">
                  <Smartphone className="h-11 w-11 text-emerald-700" />
                  <div className="mt-4">
                    <div className="text-2xl font-bold text-[#0B1020]">
                      {language === 'hi'
                        ? '2. सुरक्षित यूपीआई और बैंक नियम'
                        : '2. Safe UPI & Bank Rules'}
                    </div>
                    <p className="mt-2 text-lg text-slate-700">
                      {language === 'hi'
                        ? 'अपनी पेंशन, बैंक खाते और यूपीआई भुगतान को सुरक्षित रखने के आसान नियम।'
                        : 'Simple rules to protect your pension, bank account, and UPI payments.'}
                    </p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleNavigate('practice', {
                    en: 'Easy Safety Practice. Let us practice 3 everyday situations together. There is no rush and no penalty for mistakes.',
                    hi: 'आसान सुरक्षा अभ्यास। आइए साथ मिलकर 3 रोज़मर्रा के उदाहरणों का अभ्यास करें। कोई जल्दी नहीं है और गलती पर कोई अंक नहीं कटते।',
                  })
                }
                className="flex min-h-[200px] flex-col overflow-hidden rounded-2xl border-2 border-slate-900/15 bg-white text-left shadow-xs transition-all hover:border-amber-700 hover:shadow-md"
              >
                <div className="warp-mesh-solar h-2 w-full" aria-hidden="true" />
                <div className="flex flex-1 flex-col items-start justify-between p-7">
                  <HeartHandshake className="h-11 w-11 text-amber-700" />
                  <div className="mt-4">
                    <div className="text-2xl font-bold text-[#0B1020]">
                      {language === 'hi'
                        ? '3. आसान सुरक्षा अभ्यास'
                        : '3. Easy Safety Practice'}
                    </div>
                    <p className="mt-2 text-lg text-slate-700">
                      {language === 'hi'
                        ? 'बिना किसी समय सीमा के 3 सरल उदाहरणों से ठगी पहचानना सीखें।'
                        : 'Try 3 gentle real-life examples with spoken tips and no time limit.'}
                    </p>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleNavigate('help', {
                    en: 'Emergency Help. If you lost money to a fraud call or message, call 1 9 3 0 immediately. Stay calm and follow these 4 simple steps.',
                    hi: 'आपातकालीन सहायता। यदि किसी ठगी कॉल या संदेश से आपके पैसे कट गए हैं, तो तुरंत 1 9 3 0 पर कॉल करें। शांत रहें और ये 4 आसान कदम उठाएँ।',
                  })
                }
                className="flex min-h-[200px] flex-col overflow-hidden rounded-2xl border-2 border-slate-900/15 bg-white text-left shadow-xs transition-all hover:border-rose-700 hover:shadow-md"
              >
                <div className="warp-mesh-crimson h-2 w-full" aria-hidden="true" />
                <div className="flex flex-1 flex-col items-start justify-between p-7">
                  <PhoneCall className="h-11 w-11 text-rose-700" />
                  <div className="mt-4">
                    <div className="text-2xl font-bold text-[#0B1020]">
                      {language === 'hi'
                        ? '4. आपातकालीन मदद (1930 पर कॉल करें)'
                        : '4. Emergency Help (Call 1930)'}
                    </div>
                    <p className="mt-2 text-lg text-slate-700">
                      {language === 'hi'
                        ? 'गलती से ओटीपी बता दिया या पैसे कट गए? तुरंत ये कदम उठाएँ।'
                        : 'Lost money or shared an OTP by mistake? Follow these immediate steps.'}
                    </p>
                  </div>
                </div>
              </button>
            </div>
          </section>
        )}

        {/* SCREEN 1: SIMPLE MESSAGE CHECKER */}
        {screen === 'check' && (
          <section className="overflow-hidden rounded-2xl border-2 border-slate-900/15 bg-white shadow-xs">
            <div className="warp-mesh-sapphire h-2 w-full" aria-hidden="true" />
            <div className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-3xl font-bold text-[#0B1020]">
                  {language === 'hi'
                    ? 'संदिग्ध संदेश या लिंक जाँचें'
                    : 'Check a Suspicious Message'}
                </h2>
                <button
                  type="button"
                  onClick={() => void speakText(getCurrentScreenGuideText())}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-blue-600/30 bg-blue-50 px-4 py-2 text-base font-semibold text-blue-900 hover:bg-blue-100"
                >
                  <Volume2 className="h-5 w-5 text-blue-700" />
                  <span>{language === 'hi' ? 'निर्देश सुनें' : 'Read Instructions'}</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setMessageText(
                      'URGENT: Your bank KYC has expired. Your account will be blocked in 2 hours. Click http://sbi-kyc-update.xyz and enter your OTP.'
                    )
                  }
                  className="min-h-[48px] rounded-xl border-2 border-slate-900/15 bg-[#F4F5F7] px-4 py-2.5 text-base font-semibold text-[#0B1020] hover:border-blue-700"
                >
                  {language === 'hi'
                    ? 'उदाहरण: नकली बैंक एसएमएस'
                    : 'Try Example: Fake Bank SMS'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setMessageText(
                      language === 'hi'
                        ? 'सुप्रभात पापा, हम आज शाम 5 बजे चाय पर घर आएँगे। जल्द मिलते हैं!'
                        : 'Good morning Dad, we will come over for tea at 5 PM today. See you soon!'
                    )
                  }
                  className="min-h-[48px] rounded-xl border-2 border-emerald-600/30 bg-emerald-50 px-4 py-2.5 text-base font-semibold text-emerald-950 hover:border-emerald-700"
                >
                  {language === 'hi'
                    ? 'उदाहरण: सुरक्षित पारिवारिक संदेश'
                    : 'Try Example: Safe Family Message'}
                </button>
              </div>

              <textarea
                rows={4}
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={
                  language === 'hi'
                    ? 'संदेश या वेबसाइट लिंक यहाँ पेस्ट करें या लिखें...'
                    : 'Paste or type the message or website link here...'
                }
                className="w-full rounded-xl border-2 border-slate-900/20 bg-[#F4F5F7] p-5 text-xl leading-relaxed text-[#0B1020] placeholder:text-slate-500 focus:border-blue-700 focus:bg-white"
              />

              <button
                type="button"
                disabled={checkingMessage || !messageText.trim()}
                onClick={handleCheckMessage}
                className="inline-flex min-h-[60px] w-full items-center justify-center gap-3 rounded-xl bg-[#0B1020] px-6 py-4 text-xl font-bold text-white shadow-xs transition-colors hover:bg-slate-800 disabled:opacity-50"
              >
                {checkingMessage && <Loader2 className="h-6 w-6 animate-spin text-[#71DCFF]" />}
                <span>
                  {checkingMessage
                    ? language === 'hi'
                      ? 'जाँच की जा रही है...'
                      : 'Checking Safely...'
                    : language === 'hi'
                      ? 'अभी इस संदेश की जाँच करें'
                      : 'Check This Message Now'}
                </span>
              </button>

              {scanResult && (
                <div
                  className={`space-y-4 rounded-2xl border-2 p-6 ${
                    scanResult.score >= 70
                      ? 'border-rose-600 bg-rose-50 text-rose-950'
                      : scanResult.score >= 45
                        ? 'border-amber-600 bg-amber-50 text-amber-950'
                        : 'border-emerald-600 bg-emerald-50 text-emerald-950'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-2xl font-bold">
                      {scanResult.score >= 45 ? (
                        <AlertTriangle
                          className={`h-8 w-8 shrink-0 ${
                            scanResult.score >= 70 ? 'text-rose-600' : 'text-amber-700'
                          }`}
                        />
                      ) : (
                        <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-700" />
                      )}
                      <span>
                        {scanResult.score >= 70
                          ? language === 'hi'
                            ? 'खतरा — यह ठगी (SCAM) लग रहा है'
                            : 'DANGER — This looks like a SCAM'
                          : scanResult.score >= 45
                            ? language === 'hi'
                              ? 'सावधान — पहले परिवार या बैंक से पूछें'
                              : 'BE CAREFUL — Ask family or your bank first'
                            : language === 'hi'
                              ? 'सुरक्षित लगता है — कोई ठगी संकेत नहीं मिला'
                              : 'LOOKS SAFE — No scam signs found'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        void speakText(`${scanResult.summary} ${scanResult.recommendedAction}`)
                      }
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border-2 border-slate-900/15 bg-white px-4 py-2 text-base font-semibold text-[#0B1020] hover:border-[#0B1020]"
                    >
                      <Volume2 className="h-5 w-5 text-blue-700" />
                      <span>{language === 'hi' ? 'परिणाम सुनें' : 'Hear Result'}</span>
                    </button>
                  </div>

                  <p className="text-xl leading-relaxed text-[#0B1020]">
                    {scanResult.recommendedAction}
                  </p>

                  {scanResult.triggeredRules.length > 0 && (
                    <div className="space-y-2 border-t border-slate-900/15 pt-4">
                      <div className="text-lg font-bold text-[#0B1020]">
                        {language === 'hi'
                          ? 'साइबरशील्ड आपको क्यों चेतावनी दे रहा है:'
                          : 'Why CyberShield is warning you:'}
                      </div>
                      <ul className="list-disc space-y-2 pl-6 text-lg text-[#0B1020]">
                        {scanResult.triggeredRules.map((r) => (
                          <li key={r.id}>{r.name}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* SCREEN 2: SAFE UPI & BANK RULES */}
        {screen === 'upi' && (
          <section className="space-y-6">
            <h2 className="font-display text-3xl font-bold text-[#0B1020]">
              {language === 'hi'
                ? 'सुरक्षित बैंकिंग और यूपीआई के 3 सुनहरे नियम'
                : '3 Golden Rules for Safe Banking & UPI'}
            </h2>

            {UPI_RULES.map((rule) => (
              <div
                key={rule.id}
                className="space-y-3 rounded-2xl border-2 border-slate-900/15 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-2xl font-bold text-blue-800">
                    {rule.num[language]}: {rule.title[language]}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void speakText(
                        `${rule.num[language]}. ${rule.title[language]}. ${rule.body[language]}`
                      )
                    }
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-blue-600/30 bg-blue-50 px-4 py-2 text-base font-semibold text-blue-900 hover:bg-blue-100"
                  >
                    <Volume2 className="h-5 w-5 text-blue-700" />
                    <span>{language === 'hi' ? 'सुनें' : 'Listen'}</span>
                  </button>
                </div>
                <p className="text-xl leading-relaxed text-slate-800">{rule.body[language]}</p>
              </div>
            ))}
          </section>
        )}

        {/* SCREEN 3: EASY PRACTICE */}
        {screen === 'practice' && (
          <section className="overflow-hidden rounded-2xl border-2 border-slate-900/15 bg-white shadow-xs">
            <div className="warp-mesh-solar h-2 w-full" aria-hidden="true" />
            <div className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="text-lg font-bold text-amber-800">
                  {language === 'hi'
                    ? `अभ्यास ${practiceIdx + 1} / ${SENIOR_PRACTICE_SCENARIOS.length}`
                    : `Practice ${practiceIdx + 1} of ${SENIOR_PRACTICE_SCENARIOS.length}`}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void speakText(
                      `${currentPractice.title[language]}. ${currentPractice.story[language]} ${currentPractice.question[language]}`
                    )
                  }
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border-2 border-blue-600/30 bg-blue-50 px-4 py-2 text-base font-semibold text-blue-900 hover:bg-blue-100"
                >
                  <Volume2 className="h-5 w-5 text-blue-700" />
                  <span>{language === 'hi' ? 'कहानी सुनें' : 'Read Story Aloud'}</span>
                </button>
              </div>

              <h2 className="font-display text-3xl font-bold text-[#0B1020]">
                {currentPractice.title[language]}
              </h2>
              <div className="rounded-xl border-2 border-slate-900/15 bg-[#F4F5F7] p-5 text-xl leading-relaxed text-[#0B1020]">
                {currentPractice.story[language]}
              </div>
              <p className="text-2xl font-semibold text-[#0B1020]">
                {currentPractice.question[language]}
              </p>

              <div className="space-y-4">
                {currentPractice.options.map((opt, idx) => {
                  const isSelected = chosenOption === idx;
                  return (
                    <button
                      key={opt.label.en}
                      type="button"
                      onClick={() => {
                        setChosenOption(idx);
                        if (voiceEnabled) void speakText(opt.feedback[language]);
                      }}
                      className={`min-h-[68px] w-full rounded-xl border-2 p-5 text-left text-xl font-semibold transition-colors ${
                        isSelected
                          ? opt.safe
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                            : 'border-rose-600 bg-rose-50 text-rose-950'
                          : 'border-slate-900/15 bg-white text-[#0B1020] hover:border-blue-700 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label[language]}
                    </button>
                  );
                })}
              </div>

              {chosenOption !== null && (
                <div className="space-y-4 rounded-xl border-2 border-blue-600/30 bg-blue-50 p-5">
                  <p className="text-xl font-medium leading-relaxed text-[#0B1020]">
                    {currentPractice.options[chosenOption].feedback[language]}
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        void speakText(currentPractice.options[chosenOption].feedback[language])
                      }
                      className="inline-flex min-h-[54px] items-center gap-2 rounded-xl border-2 border-slate-900/15 bg-white px-5 py-3 text-lg font-semibold text-[#0B1020] hover:border-[#0B1020]"
                    >
                      <Volume2 className="h-5 w-5 text-blue-700" />
                      <span>{language === 'hi' ? 'फिर से सुनें' : 'Hear Explanation Again'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        setChosenOption(null);
                        setPracticeIdx((prev) => (prev + 1) % SENIOR_PRACTICE_SCENARIOS.length);
                      }}
                      className="min-h-[54px] rounded-xl bg-[#0B1020] px-6 py-3 text-lg font-bold text-white hover:bg-slate-800"
                    >
                      {language === 'hi' ? 'अगला अभ्यास देखें' : 'Try Next Practice Story'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* SCREEN 4: EMERGENCY 1930 HELP */}
        {screen === 'help' && (
          <section className="overflow-hidden rounded-2xl border-2 border-rose-600/35 bg-white shadow-xs">
            <div className="warp-mesh-crimson h-2 w-full" aria-hidden="true" />
            <div className="space-y-6 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-3xl font-bold text-[#0B1020]">
                  {language === 'hi'
                    ? 'आपातकालीन मदद: तुरंत 1930 डायल करें'
                    : 'Emergency Help: Dial 1930 Immediately'}
                </h2>
                <button
                  type="button"
                  onClick={() => void speakText(getCurrentScreenGuideText())}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-base font-bold text-white hover:bg-rose-700"
                >
                  <Volume2 className="h-5 w-5" />
                  <span>
                    {language === 'hi' ? 'आपातकालीन कदम सुनें' : 'Read Emergency Steps'}
                  </span>
                </button>
              </div>

              <div className="warp-mesh-crimson rounded-2xl p-6 text-center text-white shadow-sm">
                <div className="text-lg font-medium text-white/90">
                  {language === 'hi'
                    ? 'राष्ट्रीय साइबर अपराध हेल्पलाइन (भारत · 24x7)'
                    : 'National Cybercrime Helpline (India · 24x7)'}
                </div>
                <div className="mt-1 font-mono text-5xl font-bold tracking-wider text-white">
                  1930
                </div>
                <div className="mt-2 text-lg text-white/90">
                  {language === 'hi' ? 'आधिकारिक पोर्टल: ' : 'Official Portal: '}
                  <span className="font-mono underline">cybercrime.gov.in</span>
                </div>
              </div>

              <ol className="space-y-4 text-xl text-[#0B1020]">
                <li className="rounded-xl border-2 border-slate-900/15 bg-[#F4F5F7] p-5">
                  {language === 'hi' ? (
                    <>
                      <strong>कदम 1:</strong> पहले 1 घंटे के भीतर <strong>1930</strong> पर कॉल करें ताकि अधिकारी ठग का बैंक खाता फ्रीज़ करने का प्रयास कर सकें।
                    </>
                  ) : (
                    <>
                      <strong>Step 1:</strong> Call <strong>1930</strong> within the first hour so authorities can try to freeze the scammer&apos;s bank account.
                    </>
                  )}
                </li>
                <li className="rounded-xl border-2 border-slate-900/15 bg-[#F4F5F7] p-5">
                  {language === 'hi' ? (
                    <>
                      <strong>कदम 2:</strong> परिवार के किसी भरोसेमंद सदस्य को बताएँ और ज़रूरत होने पर बैंक शाखा से एटीएम कार्ड या नेट बैंकिंग ब्लॉक करवाएँ।
                    </>
                  ) : (
                    <>
                      <strong>Step 2:</strong> Call a trusted family member and inform your bank branch to block your ATM card or net banking if needed.
                    </>
                  )}
                </li>
                <li className="rounded-xl border-2 border-slate-900/15 bg-[#F4F5F7] p-5">
                  {language === 'hi' ? (
                    <>
                      <strong>कदम 3:</strong> ठग का एसएमएस, व्हाट्सएप चैट या फ़ोन नंबर न हटाएँ — पुलिस को सबूत के तौर पर इनकी ज़रूरत होती है।
                    </>
                  ) : (
                    <>
                      <strong>Step 3:</strong> Do NOT delete the scammer&apos;s SMS, WhatsApp chat, or phone number — police need these as proof.
                    </>
                  )}
                </li>
                <li className="rounded-xl border-2 border-slate-900/15 bg-[#F4F5F7] p-5">
                  {language === 'hi' ? (
                    <>
                      <strong>कदम 4:</strong> पैसे वापस दिलाने का वादा करने वाले किसी भी व्यक्ति को कभी कोई &quot;रिकवरी फीस&quot; न दें।
                    </>
                  ) : (
                    <>
                      <strong>Step 4:</strong> Never pay a &quot;recovery fee&quot; to anyone who claims they can bring your money back.
                    </>
                  )}
                </li>
              </ol>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
