'use client';

// "Listen to the whole lesson": reads the Scripture, explanation and the family parts aloud,
// one after another, with the device voice from Settings. Speech is on-device (no ElevenLabs);
// only a draft passage's text may come from the app's WEB API. Stops when the lesson is left
// or the app is hidden.

import { useEffect, useRef, useState } from 'react';
import { apiUrl } from '../../lib/apiBase';
import { loadSettings } from '../../lib/appSettings';
import { pickReadingVoice, stopSpeech } from '../../lib/speech';
import type { LearnLesson } from '../../lib/learn/content';
import { lessonListenScript, type ListenSegment, type VerseLine } from '../../lib/learn/listenScript';
import { fs } from '../../lib/learn/textScale';
import { nativeSpeak, nativeStop, nativeTtsAvailable, pickNativeVoice, type NativeVoice } from '../../lib/nativeTts';

const LOCAL_PASSAGES = '/data/learn_passages_en_v1.json';

export default function ListenWholeLesson({ lesson }: { lesson: LearnLesson }) {
  const [script, setScript] = useState<ListenSegment[] | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const runRef = useRef(0);
  const canSpeak = typeof window !== 'undefined' && ('speechSynthesis' in window || nativeTtsAvailable());

  useEffect(() => {
    let cancelled = false;
    // Same sources as ScripturePassage: the bundled WEB text first, the app's WEB API for a
    // passage that is not bundled (draft lessons).
    (async () => {
      const bundled: Record<string, VerseLine[]> = await fetch(LOCAL_PASSAGES)
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({}));
      const texts: Record<string, VerseLine[] | undefined> = {};
      for (const p of lesson.passages) {
        const key = `${p.start}|${p.end}`;
        if (bundled[key]?.length) { texts[key] = bundled[key]; continue; }
        texts[key] = await fetch(apiUrl(`/api/passage?start=${encodeURIComponent(p.start)}&end=${encodeURIComponent(p.end)}`))
          .then((r) => (r.ok ? r.json() : {}))
          .then((d: { lines?: VerseLine[] }) => (Array.isArray(d.lines) ? d.lines : undefined))
          .catch(() => undefined);
      }
      if (!cancelled) setScript(lessonListenScript(lesson, texts));
    })();
    return () => { cancelled = true; };
  }, [lesson]);

  // Native speech (iOS app) can use downloaded Enhanced/Premium voices; the web view can't.
  const native = nativeTtsAvailable();
  const nativeVoice = useRef<NativeVoice | null>(null);
  const pausedAt = useRef<number | null>(null);

  function silence() {
    if (native) void nativeStop();
    else { try { stopSpeech(); } catch {} }
  }

  function stop() {
    runRef.current++;
    pausedAt.current = null;
    silence();
    setIndex(null);
    setPaused(false);
  }

  // The voice that will read, shown on the card so it's clear which one is in use. Web voices can
  // arrive late (voiceschanged), e.g. after a new voice is downloaded in iOS Settings.
  const [voiceName, setVoiceName] = useState<string | null>(null);
  useEffect(() => {
    if (!canSpeak) return;
    let cancelled = false;
    if (native) {
      pickNativeVoice(loadSettings())
        .then((v) => {
          if (cancelled) return;
          nativeVoice.current = v;
          setVoiceName(v ? v.name : null);
          console.log(`[learn-voice] whole-lesson native picked=${v ? `${v.name}|${v.voiceURI}` : 'none'}`);
        })
        .catch((e) => console.log(`[learn-voice] native voices failed: ${e?.message || e}`));
      return () => { cancelled = true; };
    }
    const check = () => {
      try {
        const all = window.speechSynthesis.getVoices?.() ?? [];
        const v = pickReadingVoice(all, loadSettings());
        setVoiceName(v ? v.name : null);
      } catch {}
    };
    check();
    try { window.speechSynthesis.addEventListener?.('voiceschanged', check); } catch {}
    return () => { try { window.speechSynthesis.removeEventListener?.('voiceschanged', check); } catch {} };
  }, [canSpeak, native]);

  useEffect(() => {
    const run = runRef;
    const onHide = () => {
      if (!document.hidden) return;
      run.current++;
      pausedAt.current = null;
      if (native) void nativeStop(); else { try { stopSpeech(); } catch {} }
      setIndex(null);
      setPaused(false);
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      run.current++;
      if (native) void nativeStop(); else { try { stopSpeech(); } catch {} }
    };
  }, [native]);

  async function speakNative(all: ListenSegment[], from: number, runId: number) {
    const rate = loadSettings().readerRate || 1;
    for (let i = from; i < all.length; i++) {
      if (runRef.current !== runId) return;
      setIndex(i);
      pausedAt.current = i;
      try {
        await nativeSpeak(all[i].text, nativeVoice.current, rate);
      } catch {
        if (runRef.current === runId) setIndex(null);
        return;
      }
    }
    if (runRef.current === runId) { pausedAt.current = null; setIndex(null); }
  }

  function speak(all: ListenSegment[], i: number, runId: number) {
    if (runRef.current !== runId) return;
    if (i >= all.length) { setIndex(null); return; }
    setIndex(i);
    const u = new SpeechSynthesisUtterance(all[i].text);
    try {
      const s = loadSettings();
      u.lang = s.readerLang || 'en-US';
      u.rate = s.readerRate || 1;
      const voice = pickReadingVoice(window.speechSynthesis.getVoices?.() ?? [], s);
      if (voice) { u.voice = voice; u.lang = voice.lang || u.lang; }
    } catch {}
    u.onend = () => speak(all, i + 1, runId);
    u.onerror = () => { if (runRef.current === runId) setIndex(null); };
    window.speechSynthesis.speak(u);
  }

  function start() {
    if (!script?.length) return;
    stop();
    const runId = runRef.current;
    if (native) void speakNative(script, 0, runId);
    else speak(script, 0, runId);
  }

  function pauseOrResume() {
    if (native) {
      // The native engine has no pause: stop now, then resume from the start of this part.
      if (!script) return;
      if (paused) {
        const from = pausedAt.current ?? 0;
        runRef.current++;
        const runId = runRef.current;
        setPaused(false);
        void speakNative(script, from, runId);
      } else {
        runRef.current++;
        void nativeStop();
        setPaused(true);
      }
      return;
    }
    try {
      if (paused) window.speechSynthesis.resume();
      else window.speechSynthesis.pause();
      setPaused(!paused);
    } catch {}
  }

  if (!canSpeak || !script?.length) return null;
  const playing = index !== null;
  const btn = { minHeight: 44, borderRadius: 22, fontSize: fs(15) } as const;

  return (
    <section
      aria-label="Listen to the whole lesson"
      style={{ marginTop: 16, padding: 14, borderRadius: 16, border: '1px solid var(--btc-border)', background: 'var(--btc-surface)' }}
    >
      {!playing ? (
        <button type="button" className="btc-btn" onClick={start} style={{ ...btn, width: '100%' }}>
          <span aria-hidden="true">🎧 </span>Listen to the whole lesson
        </button>
      ) : (
        <>
          <p role="status" aria-live="polite" style={{ margin: '0 0 10px', fontSize: fs(14), fontWeight: 700 }}>
            {paused ? 'Paused' : 'Reading'}: {script[index].section}
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btc-btn" onClick={pauseOrResume} style={{ ...btn, flex: 1 }}>
              {paused ? 'Resume' : 'Pause'}
            </button>
            <button type="button" className="btc-btn btc-btn-secondary" onClick={stop} style={{ ...btn, flex: 1 }}>
              Stop
            </button>
          </div>
        </>
      )}
      <p className="btc-text-muted" style={{ margin: '8px 0 0', fontSize: fs(12) }}>
        Reads the Scripture, explanation, questions, activity and prayer.
        {voiceName ? ` Voice: ${voiceName}.` : ' Uses this device’s voice.'}
      </p>
    </section>
  );
}
