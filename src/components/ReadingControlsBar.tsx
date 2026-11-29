'use client';

// Floating Pause/Resume + Stop bar shown while a passage is read aloud, so the controls stay in
// reach as the passage scrolls. Same look and position as the Learn passage reader: above the
// tab bar, clear of the safe areas (and of iPhone Duo's reserved columns via duo-float).

export default function ReadingControlsBar({
  label,
  paused,
  onPauseResume,
  onStop,
}: {
  label: string;
  paused: boolean;
  onPauseResume: () => void;
  onStop: () => void;
}) {
  const btn = { minHeight: 44, padding: '0 16px', fontSize: 15, borderRadius: 22 } as const;
  return (
    <div
      role="region"
      aria-label="Reading controls"
      className="duo-float"
      style={{
        position: 'fixed',
        left: 'calc(12px + env(safe-area-inset-left))',
        right: 'calc(12px + env(safe-area-inset-right))',
        bottom: 'calc(80px + env(safe-area-inset-bottom))',
        maxWidth: 560,
        margin: '0 auto',
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 12px',
        borderRadius: 16,
        background: 'var(--btc-nav-bg)',
        border: '1px solid var(--btc-border)',
        boxShadow: '0 6px 24px rgba(0,0,0,0.35)',
      }}
    >
      <span aria-live="polite" style={{ flex: '1 1 auto', fontSize: 14, fontWeight: 600, color: 'var(--btc-ink)' }}>
        {paused ? 'Paused' : 'Reading'}{label ? ` ${label}` : ''}
      </span>
      <button type="button" className="btc-btn" onClick={onPauseResume} style={btn}>
        {paused ? 'Resume' : 'Pause'}
      </button>
      <button type="button" className="btc-btn btc-btn-secondary" onClick={onStop} style={btn}>
        Stop
      </button>
    </div>
  );
}
