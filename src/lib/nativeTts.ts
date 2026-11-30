// Native iOS/Android speech (AVSpeechSynthesizer on iOS) via @capacitor-community/text-to-speech.
// The app's web view only sees the built-in compact voices; the native engine can also use the
// Enhanced and Premium voices people download in iOS Settings (e.g. "Ava (Premium)").

import { Capacitor } from '@capacitor/core';
import { bestVoiceFor } from './speech';

// Loaded only when used: the plugin module touches `window`, which breaks the static export.
// Wrapped in an object: a Capacitor plugin proxy answers `.then`, so awaiting it directly would
// treat it as a promise and never resolve.
const tts = () => import('@capacitor-community/text-to-speech').then((m) => ({ p: m.TextToSpeech }));

export type NativeVoice = { index: number; name: string; lang: string; voiceURI: string };

export function nativeTtsAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('TextToSpeech');
  } catch {
    return false;
  }
}

/** Every voice the native engine has, with the index speak() needs. */
export async function listNativeVoices(): Promise<NativeVoice[]> {
  const { voices } = await (await tts()).p.getSupportedVoices();
  return voices.map((v, index) => ({ index, name: v.name, lang: v.lang, voiceURI: v.voiceURI }));
}

/** The saved Settings voice when the native engine has it, else the best one (Premium first). */
export async function pickNativeVoice(prefs: { readerVoiceURI?: string; readerLang?: string }): Promise<NativeVoice | null> {
  const list = await listNativeVoices();
  const chosen = prefs.readerVoiceURI ? list.find((v) => v.voiceURI === prefs.readerVoiceURI) : undefined;
  const best = chosen ?? (bestVoiceFor(list as unknown as SpeechSynthesisVoice[], prefs.readerLang || 'en-US') as unknown as (typeof list)[number] | null);
  return best ? { index: best.index, name: best.name, lang: best.lang, voiceURI: best.voiceURI } : null;
}

/** Speaks one piece of text; resolves when it finishes or is stopped. */
export async function nativeSpeak(text: string, voice: NativeVoice | null, rate: number): Promise<void> {
  return (await tts()).p.speak({
    text,
    lang: voice?.lang || 'en-US',
    rate,
    voice: voice ? voice.index : undefined,
    // "playback" so it is heard with the ring/silent switch on silent, like other audio.
    category: 'playback',
  });
}

export async function nativeStop(): Promise<void> {
  try { await (await tts()).p.stop(); } catch {}
}

/**
 * Reads lines one after another with the Settings voice (native engine), from line `from`.
 * Stops early once isCurrent() is false. Resolves true when it reached the end.
 */
export async function nativeReadLines(
  texts: string[],
  from: number,
  prefs: { readerVoiceURI?: string; readerLang?: string; readerRate?: number },
  isCurrent: () => boolean,
  onLine: (i: number) => void,
): Promise<boolean> {
  const voice = await pickNativeVoice(prefs).catch(() => null);
  for (let i = from; i < texts.length; i++) {
    if (!isCurrent()) return false;
    onLine(i);
    try {
      await nativeSpeak(texts[i], voice, prefs.readerRate || 1);
    } catch {
      return false;
    }
  }
  return isCurrent();
}
