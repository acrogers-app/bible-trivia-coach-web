'use client';

// Links Family Night to the Learn "family" lessons (read, talk and pray together). Renders
// nothing until a usable family lesson exists, so a release build with no approved family
// lessons shows Family Night exactly as before.

import Link from 'next/link';
import { useLearnData, useUsableTopics } from '../../lib/learn/useLearn';

export default function FamilyLessonsLink({ variant }: { variant: 'setup' | 'winner' }) {
  const topics = useUsableTopics(useLearnData().data);
  const family = topics
    .map(({ topic, lessons }) => ({ topic, lessons: lessons.filter((l) => l.family) }))
    .filter((t) => t.lessons.length > 0);
  if (family.length === 0) return null;

  // One family lesson: go straight to it. More: open the topic list.
  const first = family[0];
  const href =
    family.length === 1 && first.lessons.length === 1
      ? `/learn/lesson?id=${encodeURIComponent(first.lessons[0].id)}`
      : family.length === 1
        ? `/learn/topic?id=${encodeURIComponent(first.topic.id)}`
        : '/learn';

  const winner = variant === 'winner';
  return (
    <Link
      href={href}
      style={{
        display: 'flex', gap: 12, alignItems: 'center', textAlign: 'left', textDecoration: 'none',
        marginTop: winner ? 14 : 0, marginBottom: winner ? 0 : 14, padding: '12px 14px', borderRadius: 14,
        minHeight: 44,
        border: winner ? '1px solid var(--game-row-border)' : '1px solid var(--btc-border)',
        background: winner ? 'var(--game-row-bg)' : 'var(--btc-surface)',
        color: winner ? 'var(--game-ink)' : 'var(--btc-ink)',
      }}
    >
      <span aria-hidden="true" style={{ fontSize: 26 }}>📖</span>
      <span style={{ flex: 1 }}>
        <strong style={{ display: 'block', fontSize: 15 }}>
          {winner ? 'Keep going together' : 'Family lessons'}
        </strong>
        <span
          className={winner ? undefined : 'btc-text-muted'}
          style={{ display: 'block', fontSize: 13, lineHeight: 1.4, marginTop: 2, ...(winner ? { color: 'var(--game-muted)' } : {}) }}
        >
          {winner
            ? 'Read a short Bible lesson, talk it over, and pray together.'
            : 'Before or after the game: a short Bible lesson to read, talk about and pray together.'}
        </span>
      </span>
      <span aria-hidden="true" style={{ fontWeight: 800 }}>›</span>
    </Link>
  );
}
