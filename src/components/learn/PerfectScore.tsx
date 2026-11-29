'use client';

// A small celebration when a family lesson's check is answered 5 of 5. Fun only: it never
// says anything about faith or God's approval, and nothing is saved or shared. Respects
// Reduce Motion (no confetti or bounce).

import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { Haptics, NotificationType } from '@capacitor/haptics';
import { BODY_FS, fs } from '../../lib/learn/textScale';

export default function PerfectScore({ total }: { total: number }) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    try {
      if (Capacitor.isNativePlatform()) Haptics.notification({ type: NotificationType.Success }).catch(() => {});
    } catch {}
    let reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch {}
    if (reduce) return;
    (async () => {
      const confetti = (await import('canvas-confetti')).default;
      const colors = ['#22c55e', '#facc15', '#38bdf8', '#ec4899', '#a855f7'];
      const end = Date.now() + 1500;
      (function frame() {
        confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors });
        confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors });
        if (Date.now() < end) requestAnimationFrame(frame);
      })();
    })().catch(() => {});
  }, []);

  return (
    <div
      className="btc-perfect-heading"
      style={{
        marginTop: 8, padding: 16, borderRadius: 16, textAlign: 'center',
        border: '2px solid var(--btc-accent-border)', background: 'var(--btc-accent-soft)',
      }}
    >
      <div aria-hidden="true" style={{ fontSize: fs(44), lineHeight: 1.1 }}>🌟🎉🌟</div>
      <div style={{ fontSize: fs(22), fontWeight: 900, marginTop: 6 }}>
        All {total} right!
      </div>
      <p style={{ margin: '6px 0 0', fontSize: BODY_FS, lineHeight: 1.5 }}>
        Great listening and remembering. Give each other a high five!
      </p>
    </div>
  );
}
