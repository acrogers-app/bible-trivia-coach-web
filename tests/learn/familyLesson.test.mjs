// Family lessons (approved 2026-12-01, shipped in public/data/topics_en_v1.json) and the family-session rules.
// Run: npm run test:learn
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import * as C from '../../src/lib/learn/content.ts';

const SHIPPED = JSON.parse(fs.readFileSync('public/data/topics_en_v1.json', 'utf8'));
const PACK = JSON.parse(fs.readFileSync('public/packs/trivia_core_en_v1.json', 'utf8'));
const FAMILY = SHIPPED.topics.find((t) => t.id === 'family');
const FAMILY_QS = PACK.questions.filter((q) => q.id.startsWith('family-'));
const lesson = FAMILY.lessons.find((l) => l.id === 'family-1');

const BOOKS = { Genesis: 1, Exodus: 2, Deuteronomy: 5, Isaiah: 23, Matthew: 40, Mark: 41, Luke: 42, Ephesians: 49 };
const sabbath = FAMILY.lessons.find((l) => l.id === 'family-2');
const db = new Database(path.join(process.cwd(), 'db', 'web.sqlite'), { readonly: true });
const verse = db.prepare('SELECT text FROM verses WHERE book_id = ? AND chapter = ? AND number = ?');
function parse(ref) {
  const m = ref.match(/^(.+?)\s+(\d+):(\d+)$/);
  return { book: m[1], bookId: BOOKS[m[1]], chapter: +m[2], verse: +m[3] };
}
function passageText(p) {
  const a = parse(p.start), b = parse(p.end);
  const out = [];
  for (let v = a.verse; v <= b.verse; v++) out.push(verse.get(a.bookId, a.chapter, v).text);
  return out.join(' ');
}
const inPassage = (ref, l = lesson) => {
  const r = parse(ref);
  return l.passages.some((p) => {
    const a = parse(p.start), b = parse(p.end);
    return a.bookId === r.bookId && a.chapter === r.chapter && r.verse >= a.verse && r.verse <= b.verse;
  });
};

test('the family lesson is approved and its check questions are in the trivia pack', () => {
  assert.equal(lesson.review.status, 'approved');
  assert.ok(lesson.review.reviewer && /^\d{4}-\d{2}-\d{2}$/.test(lesson.review.reviewedAt));
  const bank = new Set(PACK.questions.map((q) => q.id));
  for (const id of lesson.questionIds) assert.ok(bank.has(id), id);
});

test('the family session is complete and has the trusted-adult safety note', () => {
  assert.deepEqual(C.familySessionProblems(lesson.family), []);
  assert.match(lesson.family.safetyNote, /trusted adult/i);
  assert.match(lesson.family.safetyNote, /never be in trouble/i);
  assert.ok(lesson.family.discussion.length >= 2 && lesson.family.discussion.length <= 4);
});

test('familySessionProblems flags a missing safety note, too many questions and an empty activity', () => {
  const ok = lesson.family;
  assert.ok(C.familySessionProblems({ ...ok, safetyNote: '' }).some((p) => p.includes('safetyNote')));
  assert.ok(C.familySessionProblems({ ...ok, safetyNote: 'Be good.' }).some((p) => p.includes('trusted adult')));
  assert.ok(C.familySessionProblems({ ...ok, discussion: ['a', 'b', 'c', 'd', 'e'] }).some((p) => p.includes('discussion')));
  assert.ok(C.familySessionProblems({ ...ok, discussion: ['only one'] }).some((p) => p.includes('discussion')));
  assert.ok(C.familySessionProblems({ ...ok, activity: { title: 'x', intro: 'y', steps: [] } }).some((p) => p.includes('activity')));
  assert.deepEqual(C.familySessionProblems({ ...ok, prayer: undefined }), [], 'prayer is optional');
  assert.deepEqual(C.familySessionProblems(null), ['family must be an object']);
});

test('discussion is kept apart from scoring: the check uses only the five quiz questions', () => {
  const qs = new Map(FAMILY_QS.map((q) => [q.id, q]));
  const check = C.selectCheckQuestions(lesson, qs);
  assert.equal(check.length, C.CHECK_SIZE);
  const checkText = check.map((q) => q.text).join(' ');
  for (const d of lesson.family.discussion) assert.ok(!checkText.includes(d), 'discussion prompts are never check questions');
});

test('every check question has one valid answer and cites a verse inside the lesson passages', () => {
  for (const q of FAMILY_QS) {
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, q.id);
    assert.equal(new Set(q.options).size, q.options.length, `${q.id}: duplicate options`);
    const owner = SHIPPED.topics.flatMap((t) => t.lessons).find((l) => l.questionIds.includes(q.id));
    assert.ok(owner, `${q.id}: not used by any lesson`);
    assert.ok(inPassage(q.refStart, owner) && inPassage(q.refEnd, owner), `${q.id}: ${q.refStart} is outside the passages`);
    assert.equal(PACK.questions.filter((p) => p.id === q.id).length, 1, `${q.id}: id must appear exactly once in the pack`);
  }
});

test('check answers are supported by the WEB text they cite', () => {
  const byId = new Map(FAMILY_QS.map((q) => [q.id, q]));
  const textOf = (q) => passageText({ start: q.refStart, end: q.refEnd }).toLowerCase();
  assert.match(textOf(byId.get('family-1-q1')), /twelve years old/);
  assert.match(textOf(byId.get('family-1-q2')), /in the temple/);
  assert.match(textOf(byId.get('family-1-q3')), /listening to them and asking them questions/);
  assert.match(textOf(byId.get('family-1-q4')), /wisdom and stature/);
  const d = textOf(byId.get('family-1-q5'));
  for (const w of ['sit in your house', 'walk by the way', 'lie down', 'rise up']) assert.ok(d.includes(w), w);
});

test('every quotation in the explanation is word-for-word in the lesson passages', () => {
  const all = lesson.passages.map(passageText).join(' ');
  const quotes = [...lesson.explanation.matchAll(/“([^”]+)”/g)].map((m) => m[1].replace(/[,.]$/, ''));
  assert.ok(quotes.length >= 4);
  for (const q of quotes) assert.ok(all.includes(q), `not in WEB passages: "${q}"`);
});

test('the lesson does not present obedience as unconditional or the age stages as biblical rules', () => {
  const text = JSON.stringify(lesson).toLowerCase();
  assert.ok(!/no matter what|always obey|without question|unconditional/.test(text));
  assert.ok(!/ages? (0|zero)\s*(–|-|to)\s*4|training stage|transitioning/.test(text));
  assert.match(lesson.explanation, /in the Lord/);
});

test('mergePreviewFixture adds new draft topics and draft questions without overriding shipped ones', () => {
  const bank = new Map([['a', { id: 'a', text: 'shipped' }]]);
  const shipped = [{ id: 'grace', title: 'Grace', type: 'theme', lessons: [] }];
  const fixture = {
    topics: [{ id: 'family', title: 'Family', type: 'theme', lessons: [] }],
    questions: [{ id: 'a', text: 'draft' }, { id: 'b', text: 'draft b' }],
  };
  const out = C.mergePreviewFixture(shipped, bank, fixture);
  assert.deepEqual(out.topics.map((t) => t.id), ['grace', 'family']);
  assert.equal(out.bank.get('a').text, 'shipped');
  assert.equal(out.bank.get('b').text, 'draft b');
  assert.equal(bank.size, 1, 'the original bank is not mutated');
});

test('listen-all script: Scripture, explanation and family parts in order; parent-only notes are not read aloud', async () => {
  const L = await import('../../src/lib/learn/listenScript.ts');
  const texts = Object.fromEntries(lesson.passages.map((p) => {
    const a = parse(p.start), b = parse(p.end);
    const lines = [];
    for (let v = a.verse; v <= b.verse; v++) lines.push({ chapter: a.chapter, verse: v, text: verse.get(a.bookId, a.chapter, v).text });
    return [`${p.start}|${p.end}`, lines];
  }));
  const script = L.lessonListenScript(lesson, texts);
  const sections = [...new Set(script.map((s) => s.section))];
  assert.deepEqual(sections, ['Title', 'Scripture', 'Explanation', 'Talk together', 'Try this week', 'Pray together']);
  const all = script.map((s) => s.text).join(' ');
  assert.ok(!all.includes(lesson.family.safetyNote), 'safety note is for the parent, not read aloud');
  assert.ok(!all.includes(lesson.family.parentIntro), 'parent intro is not read aloud');
  for (const q of lesson.family.discussion) assert.ok(all.includes(L.spokenReference(q)));
  assert.ok(all.includes('chapter 2, verses 41 to 52'));
  // A passage whose text did not load is skipped, never read wrong.
  const partial = L.lessonListenScript(lesson, { [`${lesson.passages[0].start}|${lesson.passages[0].end}`]: texts[`${lesson.passages[0].start}|${lesson.passages[0].end}`] });
  assert.ok(!partial.some((s) => /Deuteronomy|Ephesians/.test(s.text) && s.section === 'Scripture' && s.text.startsWith('Deut')));
  assert.equal(L.spokenReference('Ephesians 6:1–4'), 'Ephesians chapter 6, verses 1 to 4');
  assert.ok(L.scriptChars(script) > 3000);
});

// ---- Sabbath and rest (family-2) ----

test('the Sabbath lesson is an approved, complete family session', () => {
  assert.equal(sabbath.review.status, 'approved');
  assert.deepEqual(C.familySessionProblems(sabbath.family), []);
  assert.equal(sabbath.questionIds.length, C.CHECK_SIZE);
  const bank = new Set(PACK.questions.map((q) => q.id));
  for (const id of sabbath.questionIds) assert.ok(bank.has(id), id);
});

test('Sabbath check answers are supported by the WEB text they cite', () => {
  const byId = new Map(FAMILY_QS.map((q) => [q.id, q]));
  const textOf = (id) => { const q = byId.get(id); return passageText({ start: q.refStart, end: q.refEnd }); };
  assert.match(textOf('family-2-q1'), /rested on the seventh day/);
  assert.match(textOf('family-2-q2'), /blessed the seventh day, and made it holy/);
  const v10 = textOf('family-2-q3');
  for (const w of ['son', 'daughter', 'servant', 'livestock', 'stranger']) assert.ok(v10.includes(w), w);
  assert.match(textOf('family-2-q4'), /in six days the LORD made heaven and earth/);
  assert.match(textOf('family-2-q5'), /The Sabbath was made for man/);
});

test('every Sabbath quotation is word-for-word WEB (passages, Isaiah 40:28 or Matthew 11:28)', () => {
  const extra = [passageText({ start: 'Isaiah 40:28', end: 'Isaiah 40:28' }), passageText({ start: 'Matthew 11:28', end: 'Matthew 11:28' })];
  const all = [...sabbath.passages.map(passageText), ...extra].join(' ');
  const quotes = [...sabbath.explanation.matchAll(/“([^”]+)”/g)]
    .flatMap((m) => m[1].split(' ... '))
    .map((q) => q.replace(/[,.]$/, ''));
  assert.ok(quotes.length >= 6);
  for (const q of quotes) assert.ok(all.includes(q), `not in WEB: "${q}"`);
});

test('the Sabbath lesson presents rest as a gift and names that Christians differ on the day', () => {
  assert.match(sabbath.explanation, /not tired|doesn’t faint/);
  assert.equal(sabbath.deeper.viewsDiffer, true);
  assert.match(sabbath.deeper.text, /Saturday/);
  assert.match(sabbath.deeper.text, /Sunday/);
  assert.match(sabbath.family.safetyNote, /never a punishment/);
});

test('listen-all never reads a chapter:verse as a time ("Isaiah 40 hours 28")', async () => {
  const L = await import('../../src/lib/learn/listenScript.ts');
  for (const l of FAMILY.lessons) {
    const script = L.lessonListenScript(l, {});
    for (const s of script) assert.ok(!/\d:\d/.test(s.text), `${l.id} ${s.section}: ${s.text.slice(0, 80)}`);
  }
  assert.equal(L.spokenReference('Isaiah 40:28 says'), 'Isaiah chapter 40, verse 28 says');
  assert.equal(L.spokenReference('Deuteronomy 5:12–15 and Genesis 2:2'), 'Deuteronomy chapter 5, verses 12 to 15 and Genesis chapter 2, verse 2');
});
