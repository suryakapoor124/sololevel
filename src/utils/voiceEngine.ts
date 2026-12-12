import type { VoicePresetId, VoiceSettings } from '../game/types';
import { systemAudio } from './audioEngine';

export interface VoiceCandidate {
  name: string;
  lang: string;
  voiceURI: string;
  localService: boolean;
}

export interface AnimeVoicePresetMeta {
  id: VoicePresetId;
  label: string;
  subtitle: string;
  rate: number;
  pitch: number;
  preferDeepMale?: boolean;
}

export const ANIME_VOICE_PRESETS: Record<VoicePresetId, AnimeVoicePresetMeta> = {
  anime_system: {
    id: 'anime_system',
    label: 'System Female (Anime)',
    subtitle: 'Natural human female anime System narrator (Kore studio voice)',
    rate: 0.98,
    pitch: 1.0,
  },
  architect_cold: {
    id: 'architect_cold',
    label: 'Architect Poised',
    subtitle: 'Crisp, cool-toned human female narrator (Zephyr studio voice)',
    rate: 0.95,
    pitch: 0.98,
  },
  shadow_monarch: {
    id: 'shadow_monarch',
    label: 'Shadow Monarch',
    subtitle: 'Deep commanding human male voice inspired by Jin-Woo (Charon/Fenrir)',
    rate: 0.93,
    pitch: 0.88,
    preferDeepMale: true,
  },
};

export type SpeakTone = 'normal' | 'warning' | 'arise';

const NOVELTY_VOICE_PATTERN =
  /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|deranged|fred|good news|hysterical|jester|junior|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|novelty|espeak)\b/i;

const NATURAL_HUMAN_FEMALE_PATTERN =
  /(natural|neural|aria|sonia|jenny|libby|samantha|ava|allison|serena|kate|karen|victoria|moira|tessa|fiona|google uk english female|google us english|female|en-gb-x-gba|en-us-x-sfg|en-us-x-tpf)/i;

const DEEP_HUMAN_MALE_PATTERN =
  /(natural|neural|ryan|guy|davis|daniel|george|arthur|oliver|malcolm|google uk english male|male|en-gb-x-gbd|en-us-x-tpd)/i;

/**
 * Scores locally installed SpeechSynthesis voices for offline fallback only,
 * favoring natural human neural voices and avoiding robotic/novelty voices.
 */
export function rankSystemVoice(voice: VoiceCandidate, preferDeepMale = false): number {
  const name = voice.name || '';
  const lang = (voice.lang || '').toLowerCase();

  if (NOVELTY_VOICE_PATTERN.test(name)) return -1000;

  let score = 0;

  if (lang === 'en-gb') score += 38;
  else if (lang === 'en-us') score += 36;
  else if (lang.startsWith('en')) score += 28;
  else score -= 60;

  if (voice.localService) score += 18;
  if (/natural|neural|enhanced|premium/i.test(name)) score += 35;

  if (preferDeepMale) {
    if (DEEP_HUMAN_MALE_PATTERN.test(name)) score += 45;
    if (/female|samantha|aria|sonia|jenny|zira/i.test(name)) score -= 20;
  } else {
    if (NATURAL_HUMAN_FEMALE_PATTERN.test(name)) score += 45;
    if (/google uk english female|aria|sonia|samantha|ava|jenny/i.test(name)) score += 20;
    if (/male|daniel|george|david|mark|guy/i.test(name) && !/female/i.test(name)) score -= 25;
  }

  return score;
}

/**
 * Cleans bracketed System UI syntax into natural spoken phrasing with clean cadence.
 */
export function formatAnimeSystemScript(rawText: string): string {
  return rawText
    .replace(/\[\s*!\s*\]/g, 'Notification.')
    .replace(/\[([^\]]+)\]/g, '$1')
    .replace(/\s*—\s*/g, '. ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/\bLv\.\s*(\d+)/gi, 'Level $1')
    .replace(/\b(\d+(?:\.\d+)?)\s*kg\b/gi, '$1 kilograms')
    .replace(/\b(\d+)\s*kcal\b/gi, '$1 calories')
    .replace(/\b(\d+)\s*AP\b/g, '$1 Ability Points')
    .replace(/\b(\d+)\s*MP\b/g, '$1 Mana Points')
    .replace(/\b(\d+)\s*G\b/g, '$1 Gold')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getVoiceParameters(presetId: VoicePresetId, tone: SpeakTone): { rate: number; pitch: number; volume: number } {
  const base = ANIME_VOICE_PRESETS[presetId] ?? ANIME_VOICE_PRESETS.anime_system;

  if (tone === 'arise') {
    return {
      rate: 0.86,
      pitch: 0.82,
      volume: 1.0,
    };
  }

  if (tone === 'warning') {
    return {
      rate: Math.max(0.88, Math.round((base.rate - 0.04) * 100) / 100),
      pitch: Math.max(0.85, Math.round((base.pitch - 0.05) * 100) / 100),
      volume: 1.0,
    };
  }

  return {
    rate: base.rate,
    pitch: base.pitch,
    volume: 1.0,
  };
}

// ============================================================================
// IndexedDB Persistent Offline Cache for Studio Human WAV Clips
// ============================================================================

const DB_NAME = 'solo_leveling_human_tts_v1';
const STORE_NAME = 'clips';

function openVoiceDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function getCachedWav(key: string): Promise<string | null> {
  const db = await openVoiceDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(typeof req.result === 'string' ? req.result : null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function putCachedWav(key: string, base64Wav: string): Promise<void> {
  const db = await openVoiceDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(base64Wav, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function getCachedClipCount(): Promise<number> {
  const db = await openVoiceDb();
  if (!db) return 0;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).count();
      req.onsuccess = () => resolve(req.result || 0);
      req.onerror = () => resolve(0);
    } catch {
      resolve(0);
    }
  });
}

function base64WavToObjectUrl(base64: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

/** Iconic lines pre-downloadable to IndexedDB for 100% offline studio human playback */
export const CORE_OFFLINE_ANIME_LINES: { text: string; tone: SpeakTone }[] = [
  { text: 'Notification. You have acquired the qualifications to be a Player. Will you accept?', tone: 'normal' },
  { text: 'Player qualification accepted. Calibrating your System profile.', tone: 'normal' },
  {
    text: 'Warning. Declining will leave your current state unchanged forever. Force-accepting in three, two, one.',
    tone: 'warning',
  },
  { text: 'Notification. Daily Quest, Preparing to Become Strong, has been cleared. Rewards have arrived.', tone: 'normal' },
  { text: 'Notification. You have leveled up. Your ability points have increased.', tone: 'normal' },
  { text: 'Minimum survival threshold reached. Streak saved for fifty percent experience.', tone: 'normal' },
  {
    text: 'Warning. You have failed to complete the daily quest. You have been transported to the Penalty Zone.',
    tone: 'warning',
  },
  { text: 'Penalty Quest cleared. You have survived.', tone: 'normal' },
  { text: 'Warning. Calorie Shield breached. Poison damage applied.', tone: 'warning' },
  { text: 'Status recovery complete. Well Rested buff activated. Plus twenty-five percent experience.', tone: 'normal' },
  { text: 'Fatigue detected. Daily physical requirements reduced by thirty percent.', tone: 'normal' },
  { text: 'Arise.', tone: 'arise' },
  { text: 'Notification. Shadow extraction succeeded. Shadow Infantry has joined your Shadow Army.', tone: 'normal' },
  { text: 'Notification. Shadow extraction succeeded. Tank has joined your Shadow Army.', tone: 'normal' },
  { text: 'Notification. Shadow extraction succeeded. Igris has joined your Shadow Army.', tone: 'normal' },
  { text: 'Notification. Shadow extraction succeeded. Tusk has joined your Shadow Army.', tone: 'normal' },
  {
    text: 'Notification. Shadow extraction succeeded. Marshal Beru has joined your Shadow Army. Shadow Monarch interface unlocked.',
    tone: 'normal',
  },
];

class SystemVoiceEngine {
  private settings: VoiceSettings = {
    enabled: true,
    autoNarrateScreens: true,
    preset: 'anime_system',
    voiceURI: '',
  };
  private masterSoundEnabled = true;
  private voices: SpeechSynthesisVoice[] = [];
  private voiceListeners = new Set<() => void>();
  private stateListeners = new Set<() => void>();
  private currentAudio: HTMLAudioElement | null = null;
  private currentObjectUrl: string | null = null;
  private activeAbort: AbortController | null = null;
  private speakSeq = 0;
  private speaking = false;
  private lastError: string | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.refreshVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this.refreshVoices();
      });
    }
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined';
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }

  public getLastError(): string | null {
    return this.lastError;
  }

  private setSpeaking(val: boolean) {
    if (this.speaking !== val) {
      this.speaking = val;
      this.stateListeners.forEach((fn) => fn());
    }
  }

  public subscribeState(listener: () => void): () => void {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  }

  public refreshVoices(): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    try {
      const list = window.speechSynthesis.getVoices();
      if (list && list.length > 0) {
        this.voices = list;
        this.voiceListeners.forEach((fn) => fn());
      }
    } catch {
      // Ignore
    }
    return this.voices;
  }

  public subscribeVoices(listener: () => void): () => void {
    this.voiceListeners.add(listener);
    return () => this.voiceListeners.delete(listener);
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if (this.voices.length === 0) this.refreshVoices();
    return this.voices
      .filter((v) => !NOVELTY_VOICE_PATTERN.test(v.name))
      .sort((a, b) => rankSystemVoice(b, false) - rankSystemVoice(a, false));
  }

  public configure(settings: VoiceSettings, masterSoundEnabled: boolean) {
    this.settings = settings;
    this.masterSoundEnabled = masterSoundEnabled;
    if (!settings.enabled || !masterSoundEnabled) {
      this.stop();
    }
  }

  public stop() {
    this.speakSeq += 1;
    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // Ignore
      }
      this.currentAudio = null;
    }
    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    this.setSpeaking(false);
  }

  private async fetchHumanWav(script: string, preset: VoicePresetId, tone: SpeakTone, signal?: AbortSignal): Promise<string | null> {
    const cacheKey = `${preset}|${tone}|${script}`;
    const cached = await getCachedWav(cacheKey);
    if (cached) return cached;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return null;
    }

    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: script, preset, tone }),
      signal,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData?.error || `TTS server error (${res.status})`);
    }

    const data = (await res.json()) as { audioBase64?: string };
    if (!data?.audioBase64) return null;

    await putCachedWav(cacheKey, data.audioBase64);
    return data.audioBase64;
  }

  private playWavBase64(base64Wav: string, mySeq: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (mySeq !== this.speakSeq || typeof Audio === 'undefined') {
        resolve(false);
        return;
      }
      try {
        const url = base64WavToObjectUrl(base64Wav);
        this.currentObjectUrl = url;
        const audio = new Audio(url);
        this.currentAudio = audio;
        this.setSpeaking(true);

        const cleanup = (ok: boolean) => {
          if (this.currentAudio === audio) {
            this.currentAudio = null;
          }
          if (this.currentObjectUrl === url) {
            URL.revokeObjectURL(url);
            this.currentObjectUrl = null;
          }
          if (mySeq === this.speakSeq) {
            this.setSpeaking(false);
          }
          resolve(ok);
        };

        audio.onended = () => cleanup(true);
        audio.onerror = () => cleanup(false);
        audio.play().catch(() => cleanup(false));
      } catch {
        resolve(false);
      }
    });
  }

  private speakLocalFallback(script: string, tone: SpeakTone, mySeq: number): Promise<boolean> {
    return new Promise((resolve) => {
      if (
        mySeq !== this.speakSeq ||
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        typeof SpeechSynthesisUtterance === 'undefined'
      ) {
        resolve(false);
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(script);
        const available = this.voices.length > 0 ? this.voices : this.refreshVoices();
        const preset = ANIME_VOICE_PRESETS[this.settings.preset] ?? ANIME_VOICE_PRESETS.anime_system;
        const wantDeepMale = tone === 'arise' || Boolean(preset.preferDeepMale);

        let chosen: SpeechSynthesisVoice | null = null;
        if (tone !== 'arise' && this.settings.voiceURI) {
          chosen = available.find((v) => v.voiceURI === this.settings.voiceURI) ?? null;
        }
        if (!chosen && available.length > 0) {
          let bestScore = -Infinity;
          for (const v of available) {
            const s = rankSystemVoice(v, wantDeepMale);
            if (s > bestScore) {
              bestScore = s;
              chosen = v;
            }
          }
        }
        if (chosen) {
          utterance.voice = chosen;
          utterance.lang = chosen.lang;
        } else {
          utterance.lang = 'en-GB';
        }

        const params = getVoiceParameters(this.settings.preset, tone);
        utterance.rate = params.rate;
        utterance.pitch = params.pitch;
        utterance.volume = params.volume;

        this.setSpeaking(true);
        utterance.onend = () => {
          if (mySeq === this.speakSeq) this.setSpeaking(false);
          resolve(true);
        };
        utterance.onerror = () => {
          if (mySeq === this.speakSeq) this.setSpeaking(false);
          resolve(false);
        };
        window.speechSynthesis.speak(utterance);
      } catch {
        resolve(false);
      }
    });
  }

  /**
   * Speaks any System text using studio-quality natural human voice (Gemini TTS +
   * permanent IndexedDB offline cache), falling back cleanly to natural local speech only if offline & uncached.
   */
  public async speak(
    rawText: string,
    opts?: {
      tone?: SpeakTone;
      interrupt?: boolean;
      withAura?: boolean;
      force?: boolean;
    }
  ): Promise<boolean> {
    if (!this.isSupported()) return false;
    if (!opts?.force && (!this.masterSoundEnabled || !this.settings.enabled)) return false;

    const script = formatAnimeSystemScript(rawText);
    if (!script) return false;

    const tone = opts?.tone ?? 'normal';
    const interrupt = opts?.interrupt ?? true;
    const withAura = opts?.withAura ?? true;

    if (interrupt) {
      this.stop();
    }
    const mySeq = this.speakSeq;
    const controller = new AbortController();
    this.activeAbort = controller;
    this.lastError = null;

    if (withAura) {
      systemAudio.playSystemVoiceAura(tone);
    }

    try {
      const wavBase64 = await this.fetchHumanWav(script, this.settings.preset, tone, controller.signal);
      if (mySeq !== this.speakSeq) return false;
      if (wavBase64) {
        const played = await this.playWavBase64(wavBase64, mySeq);
        if (played) return true;
      }
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError' || mySeq !== this.speakSeq) {
        return false;
      }
      this.lastError = err instanceof Error ? err.message : 'Studio voice unavailable; used offline fallback.';
      this.stateListeners.forEach((fn) => fn());
    }

    if (mySeq !== this.speakSeq) return false;
    return this.speakLocalFallback(script, tone, mySeq);
  }

  /**
   * Iconic two-stage Solo Leveling Shadow Extraction sequence:
   * 1. Deep commanding human voice: "Arise." (Fenrir + shadow echo)
   * 2. Calm natural human female System confirmation: "Shadow extraction succeeded..." (Kore)
   */
  public async speakArise(soldierName: string, unlocksMonarchTheme = false, force = false) {
    if (!force && (!this.masterSoundEnabled || !this.settings.enabled)) return;
    this.stop();

    await this.speak('Arise.', { tone: 'arise', interrupt: false, withAura: true, force });

    const confirmation = unlocksMonarchTheme
      ? `Notification. Shadow extraction succeeded. Marshal ${soldierName} has joined your Shadow Army. Shadow Monarch interface unlocked.`
      : `Notification. Shadow extraction succeeded. ${soldierName} has joined your Shadow Army.`;
    await this.speak(confirmation, { tone: 'normal', interrupt: false, withAura: true, force });
  }

  /**
   * Pre-downloads all core iconic Solo Leveling human studio voice lines into
   * IndexedDB so an offline secondary phone plays authentic human voices with zero Wi-Fi.
   */
  public async precacheOfflineAnimeVoices(
    onProgress?: (completed: number, total: number) => void
  ): Promise<{ cached: number; failed: number; error?: string }> {
    const total = CORE_OFFLINE_ANIME_LINES.length;
    let cached = 0;
    let failed = 0;
    let firstError: string | undefined;

    for (let i = 0; i < total; i++) {
      const item = CORE_OFFLINE_ANIME_LINES[i];
      const script = formatAnimeSystemScript(item.text);
      try {
        const wav = await this.fetchHumanWav(script, this.settings.preset, item.tone);
        if (wav) cached += 1;
        else failed += 1;
      } catch (err: unknown) {
        failed += 1;
        if (!firstError) {
          firstError = err instanceof Error ? err.message : 'Failed to cache offline voice pack.';
        }
      }
      onProgress?.(i + 1, total);
    }

    return { cached, failed, error: firstError };
  }
}

export const systemVoice = new SystemVoiceEngine();
