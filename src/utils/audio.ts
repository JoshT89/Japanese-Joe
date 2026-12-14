import { AUDIO_MANIFEST } from '../data/audioManifest';

// Studio Native Japanese MP3 Engine (Primary) + Web Speech Fallback + Web Audio Pentatonic SFX

let sharedAudio: HTMLAudioElement | null = null;
let audioCtx: AudioContext | null = null;
let cachedVoice: SpeechSynthesisVoice | null = null;

function getAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextCtor) {
      audioCtx = new AudioContextCtor();
    }
  }
  return audioCtx;
}

function findManifestUrl(rawText: string): string | null {
  const trimmed = rawText.trim();
  if (AUDIO_MANIFEST[trimmed]) return AUDIO_MANIFEST[trimmed];

  // Try without parenthetical gloss if needed
  const stripped = trimmed.replace(/\s*\([^)]*\)/g, '').trim();
  if (AUDIO_MANIFEST[stripped]) return AUDIO_MANIFEST[stripped];

  // Try without trailing exclamation/question punctuation
  const noPunct = trimmed.replace(/[！!？?。]+$/g, '').trim();
  if (AUDIO_MANIFEST[noPunct]) return AUDIO_MANIFEST[noPunct];

  return null;
}

const PREFERRED_VOICE_NAMES = [
  'Google 日本語',
  'Kyoko',
  'Nanami',
  'Otoya',
  'O-ren',
  'Haruka',
];

export function findBestJapaneseVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedVoice;

  const jpVoices = voices.filter(
    (v) =>
      v.lang.toLowerCase().startsWith('ja') ||
      v.name.includes('Japanese') ||
      v.name.includes('日本語')
  );
  if (!jpVoices.length) return null;

  for (const name of PREFERRED_VOICE_NAMES) {
    const match = jpVoices.find((v) => v.name.includes(name));
    if (match) {
      cachedVoice = match;
      return match;
    }
  }
  cachedVoice = jpVoices[0];
  return cachedVoice;
}

export function getJapaneseVoiceInfo(): {
  supported: boolean;
  voiceName: string;
  clipCount: number;
} {
  return {
    supported: true,
    voiceName: 'Studio Native Japanese (Nanami & Keita)',
    clipCount: Object.keys(AUDIO_MANIFEST).length,
  };
}

function speakWithWebSpeechFallback(
  text: string,
  options?: { slow?: boolean; onStart?: () => void; onEnd?: () => void }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/\s*\([^)]*\)/g, '').trim();
    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = 'ja-JP';
    utter.rate = options?.slow ? 0.68 : 0.95;
    const voice = findBestJapaneseVoice();
    if (voice) utter.voice = voice;
    utter.onstart = () => options?.onStart?.();
    utter.onend = () => options?.onEnd?.();
    utter.onerror = () => options?.onEnd?.();
    // Defer slightly after cancel() to avoid Chrome/Edge immediate-cancel bug
    window.setTimeout(() => window.speechSynthesis.speak(utter), 40);
    return true;
  } catch {
    options?.onEnd?.();
    return false;
  }
}

export function speakJapanese(
  text: string,
  options?: {
    slow?: boolean;
    onStart?: () => void;
    onEnd?: () => void;
  }
): boolean {
  const url = findManifestUrl(text);
  const el = getAudioElement();

  if (url && el) {
    try {
      // Stop any currently playing clip cleanly
      el.pause();
      el.currentTime = 0;

      // Resolve relative to base URL cleanly on localhost, subpaths, and Vercel
      const resolvedUrl = new URL(url, window.location.href).href;
      el.src = resolvedUrl;

      const rate = options?.slow ? 0.72 : 1.0;
      el.playbackRate = rate;
      // Preserve natural vocal pitch when slowed down
      const audioAny = el as HTMLAudioElement & {
        preservesPitch?: boolean;
        webkitPreservesPitch?: boolean;
        mozPreservesPitch?: boolean;
      };
      audioAny.preservesPitch = true;
      audioAny.webkitPreservesPitch = true;
      audioAny.mozPreservesPitch = true;

      el.onplay = () => {
        el.playbackRate = rate;
        options?.onStart?.();
      };
      el.onended = () => options?.onEnd?.();
      el.onerror = () => {
        // Fallback to Web Speech if clip fails to load
        speakWithWebSpeechFallback(text, options);
      };

      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          options?.onEnd?.();
        });
      }
      return true;
    } catch {
      return speakWithWebSpeechFallback(text, options);
    }
  }

  return speakWithWebSpeechFallback(text, options);
}

export type SfxType = 'tap' | 'correct' | 'wrong' | 'levelup' | 'beatHigh' | 'beatLow' | 'beatPause';

export function playSfx(type: SfxType, enabled = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const trigger = () => {
    const now = ctx.currentTime + 0.005;

    const playTone = (
      freq: number,
      startOffset: number,
      duration: number,
      gainVal: number,
      wave: OscillatorType = 'sine'
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + startOffset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.025);
    };

    switch (type) {
      case 'tap':
        playTone(640, 0, 0.055, 0.07, 'triangle');
        break;
      case 'correct':
        // Bright Japanese Yo-scale pentatonic chime (D5 -> G5 -> A5)
        playTone(587.33, 0, 0.18, 0.13, 'triangle');
        playTone(783.99, 0.075, 0.22, 0.14, 'triangle');
        playTone(880.0, 0.15, 0.3, 0.12, 'sine');
        break;
      case 'wrong':
        playTone(230, 0, 0.16, 0.12, 'sine');
        playTone(180, 0.1, 0.22, 0.1, 'sine');
        break;
      case 'levelup':
        playTone(523.25, 0, 0.22, 0.13, 'triangle');
        playTone(587.33, 0.08, 0.22, 0.13, 'triangle');
        playTone(783.99, 0.16, 0.24, 0.14, 'triangle');
        playTone(880.0, 0.24, 0.28, 0.14, 'triangle');
        playTone(1046.5, 0.33, 0.45, 0.15, 'sine');
        break;
      case 'beatHigh':
        // Crisp high wooden hyoshigi click for High pitch mora
        playTone(760, 0, 0.09, 0.16, 'triangle');
        break;
      case 'beatLow':
        // Deeper wooden click for Low pitch mora
        playTone(466, 0, 0.09, 0.15, 'triangle');
        break;
      case 'beatPause':
        // Soft whisper tick for small っ pause beat
        playTone(290, 0, 0.05, 0.07, 'sine');
        break;
    }
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}
