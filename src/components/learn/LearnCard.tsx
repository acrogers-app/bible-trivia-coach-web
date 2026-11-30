'use client';

// Learn entry point on the Play screen: a quick-action tile the same size as the others.
// Renders nothing until at least one topic has a usable (approved, or preview-build) lesson,
// so a release build with no reviewed content looks exactly like today's Play screen.

import Link from 'next/link';
import { summarize } from '../../lib/learn/progress';
import { useLearnData, useLearnProgress, useNow, useUsableTopics } from '../../lib/learn/useLearn';

export default function LearnCard() {
  const { data } = useLearnData();
  const topics = useUsableTopics(data);
  const [progress] = useLearnProgress();
  const now = useNow();

  if (topics.length === 0) return null;

  let reviews = 0;
  for (const { lessons } of topics) {
    reviews += summarize(progress, lessons.map((l) => l.id), now).reviewReady;
  }

  return (
    <Link
      href="/learn"
      style={{
        display: 'block', textAlign: 'left', padding: 14, borderRadius: 16, minHeight: 90,
        border: '1px solid var(--btc-border)', background: 'var(--btc-surface)',
        color: 'var(--btc-ink)', textDecoration: 'none',
      }}
    >
      <div aria-hidden="true" style={{ fontSize: 24, marginBottom: 4 }}>🎓</div>
      <div style={{ fontWeight: 800 }}>Learn</div>
      <div className="btc-text-muted" style={{ marginTop: 4, fontSize: 12 }}>
        {reviews > 0 ? `${reviews} review${reviews === 1 ? '' : 's'} ready` : 'Guided Bible lessons'}
      </div>
    </Link>
  );
}
