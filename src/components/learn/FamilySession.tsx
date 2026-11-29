'use client';

// Parent-and-child parts of a Learn lesson. Talk and practice only: nothing here is
// scored, tracked or sent anywhere. The lesson's check stays separate.

import type { FamilySession } from '../../lib/learn/content';
import { BODY_FS, fs } from '../../lib/learn/textScale';

const sectionStyle = {
  marginTop: 16, padding: 14, borderRadius: 16,
  border: '1px solid var(--btc-border)', background: 'var(--btc-surface)',
} as const;
const labelStyle = { fontSize: fs(12), fontWeight: 800, letterSpacing: 0.4, textTransform: 'uppercase', opacity: 0.7, marginBottom: 8 } as const;
const bodyStyle = { margin: 0, lineHeight: 1.55, fontSize: BODY_FS } as const;

/** Shown before the Scripture: who it's for, how long, and the parent's introduction and safety note. */
export function FamilyIntro({ family }: { family: FamilySession }) {
  return (
    <section style={sectionStyle} aria-label="For parents">
      <div style={labelStyle}><span aria-hidden="true">👪 </span>For parents · read first</div>
      <p className="btc-text-muted" style={{ marginTop: 0, marginBottom: 8, fontSize: fs(13), fontWeight: 700 }}>
        {family.ages} · {family.minutes}
      </p>
      <p style={bodyStyle}>{family.parentIntro}</p>
      <div
        role="note"
        aria-label="Safety note for parents"
        style={{
          marginTop: 12, padding: 12, borderRadius: 12,
          border: '2px solid var(--btc-accent-border)', background: 'var(--btc-accent-soft)',
        }}
      >
        <div style={{ fontSize: fs(13), fontWeight: 800, marginBottom: 4 }}>
          <span aria-hidden="true">🛡️ </span>Keeping children safe
        </div>
        <p style={{ ...bodyStyle, fontSize: fs(14) }}>{family.safetyNote}</p>
      </div>
    </section>
  );
}

/** Shown after the explanation: open discussion, the activity and an optional prayer. */
export function FamilyTogether({ family }: { family: FamilySession }) {
  return (
    <>
      <section style={sectionStyle} aria-label="Talk together">
        <div style={labelStyle}><span aria-hidden="true">🗣️ </span>Talk together · not scored</div>
        <p className="btc-text-muted" style={{ marginTop: 0, marginBottom: 8, fontSize: fs(13) }}>
          Pick two or three. There are no wrong answers here.
        </p>
        <ol style={{ margin: 0, paddingLeft: 22, listStyle: 'decimal', display: 'grid', gap: 8 }}>
          {family.discussion.map((q) => (
            <li key={q} style={{ lineHeight: 1.5, fontSize: BODY_FS }}>{q}</li>
          ))}
        </ol>
      </section>

      <section style={sectionStyle} aria-label={`Try this week: ${family.activity.title}`}>
        <div style={labelStyle}><span aria-hidden="true">🧺 </span>Try this week · {family.activity.title}</div>
        <p style={bodyStyle}>{family.activity.intro}</p>
        <ol style={{ margin: '10px 0 0', paddingLeft: 22, listStyle: 'decimal', display: 'grid', gap: 6 }}>
          {family.activity.steps.map((s) => (
            <li key={s} style={{ lineHeight: 1.5, fontSize: BODY_FS }}>{s}</li>
          ))}
        </ol>
        {family.activity.followUp && (
          <p style={{ ...bodyStyle, marginTop: 10 }}>{family.activity.followUp}</p>
        )}
      </section>

      {family.prayer && (
        <section style={sectionStyle} aria-label="Pray together">
          <div style={labelStyle}><span aria-hidden="true">🤲 </span>Pray together · optional</div>
          <p style={{ ...bodyStyle, fontStyle: 'italic' }}>{family.prayer}</p>
        </section>
      )}
    </>
  );
}
