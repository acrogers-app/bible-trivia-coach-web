// What "Listen to the whole lesson" reads, in order. Pure, so it can be tested without a
// browser. The parent introduction and safety note are left out on purpose: they are for the
// parent to read first, not to be played aloud to the child. "Go deeper" is optional reading
// and is left out too.

// Type-only import: this file is also loaded directly by Node in tests.
import type { LearnLesson, LessonPassage } from './content';

// Same output as formatPassage in content.ts (kept here so Node tests can load this file alone).
function passageRef(p: LessonPassage): string {
  const a = p.start.match(/^(.+?)\s+(\d+):(\d+)$/);
  const b = p.end.match(/^(.+?)\s+(\d+):(\d+)$/);
  if (!a || !b || a[1] !== b[1]) return `${p.start} – ${p.end}`;
  if (a[2] === b[2]) return a[3] === b[3] ? p.start : `${p.start}–${b[3]}`;
  return `${p.start}–${b[2]}:${b[3]}`;
}

export type VerseLine = { chapter: number; verse: number; text: string };
export type ListenSegment = { section: string; text: string };

/** Turns "Luke 2:41–52" into words a speech engine reads naturally. */
export function spokenReference(ref: string): string {
  // Every reference in the text, not just the first: speech engines read "40:28" as a time
  // ("40 hours 28"), so any chapter:verse is spelled out.
  return ref
    .replace(/(\d+):(\d+)\s*[–-]\s*(\d+):(\d+)/g, 'chapter $1, verse $2, to chapter $3, verse $4')
    .replace(/(\d+):(\d+)\s*[–-]\s*(\d+)/g, 'chapter $1, verses $2 to $3')
    .replace(/(\d+):(\d+)/g, 'chapter $1, verse $2')
    .replace(/\bverses (\d+)[–-](\d+)/g, 'verses $1 to $2');
}

/**
 * passageText maps "start|end" to that passage's verses (the bundled WEB text). A passage
 * without loaded text is skipped rather than read wrong.
 */
export function lessonListenScript(
  lesson: LearnLesson,
  passageText: Record<string, VerseLine[] | undefined>,
): ListenSegment[] {
  const out: ListenSegment[] = [];
  const add = (section: string, text: string | undefined) => {
    const t = text?.trim();
    if (t) out.push({ section, text: spokenReference(t) });
  };

  add('Title', lesson.title);
  for (const p of lesson.passages) {
    const verses = passageText[`${p.start}|${p.end}`];
    if (!verses?.length) continue;
    add('Scripture', `${spokenReference(passageRef(p))}.`);
    for (const v of verses) add('Scripture', v.text);
  }
  add('Explanation', lesson.explanation);

  const f = lesson.family;
  if (f) {
    add('Talk together', 'Talk together. Pick two or three of these questions.');
    f.discussion.forEach((q, i) => add('Talk together', `Question ${i + 1}. ${q}`));
    add('Try this week', `Try this week: ${f.activity.title}. ${f.activity.intro}`);
    f.activity.steps.forEach((s) => add('Try this week', s));
    add('Try this week', f.activity.followUp);
    if (f.prayer) add('Pray together', `Let's pray together. ${f.prayer}`);
  } else {
    add('Reflect', lesson.reflectPrompt);
  }
  return out;
}

/** Characters a recorded narration of the script would use (1 ElevenLabs credit each). */
export const scriptChars = (segments: ListenSegment[]) => segments.reduce((n, s) => n + s.text.length, 0);
