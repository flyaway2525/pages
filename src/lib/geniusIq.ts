// 天才IQテスト: 出題、審査員の評価（何でもほめる）、IQ の計算、ランク、記録の保存。
import { QUESTIONS, type Question } from './geniusIqQuestions';

/** 1 回のテストの問題数 */
export const QUESTION_COUNT = 8;
/** 1 問の制限時間（ミリ秒） */
export const TIME_LIMIT = 8000;
/** これより早い回答は「早い！」とほめられる */
export const FAST_MS = 1800;
/** これより遅い回答は「じっくり考えた！」とほめられる */
export const SLOW_MS = 6500;
export const START_IQ = 100;

const POINTS = { correct: 20, praise: 15, plain: -12 };

export type Choice = { text: string; correct: boolean; praise?: string };
export type Round = { question: Question; choices: Choice[] };

export type PraiseKind = 'correct' | 'answer' | 'fast' | 'slow' | 'silent';
export type Praise = { kind: PraiseKind; text: string; judge: number; points: number };

export type Verdict = {
  round: Round;
  /** 選んだ選択肢（時間切れなら null） */
  picked: number | null;
  elapsed: number;
  praises: Praise[];
  /** ほめどころがなかったときの、審査員のしぼり出した一言 */
  plainLine: string;
  plainJudge: number;
  /** この問題で IQ がいくつ動いたか */
  delta: number;
};

export const JUDGES = [
  { face: '🧑‍🔬', name: 'ハカセ' },
  { face: '👩‍🏫', name: 'センセイ' },
  { face: '🧓', name: 'チョーロー' },
];

/** ほめどころの種類ごとの見出し */
export const PRAISE_LABEL: Record<PraiseKind, string> = {
  correct: '正解',
  answer: '発想',
  fast: '速さ',
  slow: '熟考',
  silent: '沈黙',
};

const LINES: Record<'correct' | 'fast' | 'slow' | 'silent' | 'plain', string[]> = {
  correct: ['正解！やっぱり天才だ！', '回答できるなんてすごい！', '正解するなんて…IQいくつあるんだ！', '完璧だ！天才の中の天才！'],
  fast: ['なんて早い回答なんだ！', '考える前に答えている…直感の天才！', '光の速さだ！', '問題を読む前に答えたのか！？'],
  slow: ['ギリギリまで考え抜く粘り強さ！', 'じっくり熟考…慎重さは天才の証！', '時間をめいっぱい使う…効率の天才！'],
  silent: ['答えないという選択…！深い！', '沈黙こそ最大の回答…！', '問題そのものを疑ったのか…！'],
  plain: ['ふ、ふつう…ですね', '……ほめるところが、ない……', 'こ、これは…ただのまちがい…！', 'えっと……ふつうに、ちがいます'],
};

const shuffle = <T,>(items: T[]): T[] => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

/** 1 回分のテスト（問題と、並べかえた選択肢） */
export function makeTest(): Round[] {
  return shuffle(QUESTIONS)
    .slice(0, QUESTION_COUNT)
    .map((question) => ({
      question,
      choices: shuffle<Choice>([
        { text: question.answer, correct: true },
        ...question.wrong.map(([text, praise]) => ({ text, correct: false, praise })),
      ]),
    }));
}

/** 審査員の評価。ほめどころが 1 つでもあれば IQ が上がり、なければ下がる */
export function judge(round: Round, picked: number | null, elapsed: number): Verdict {
  const praises: Praise[] = [];
  let last = Math.floor(Math.random() * JUDGES.length);
  const add = (kind: PraiseKind, text: string, points: number) => {
    // 同じ審査員が続けてしゃべらないように
    last = (last + 1 + Math.floor(Math.random() * (JUDGES.length - 1))) % JUDGES.length;
    praises.push({ kind, text, points, judge: last });
  };

  if (picked === null) {
    add('silent', pick(LINES.silent), POINTS.praise);
  } else {
    const choice = round.choices[picked];
    if (choice.correct) add('correct', pick(LINES.correct), POINTS.correct);
    else if (choice.praise) add('answer', choice.praise, POINTS.praise);
    if (elapsed < FAST_MS) add('fast', pick(LINES.fast), POINTS.praise);
    else if (elapsed > SLOW_MS) add('slow', pick(LINES.slow), POINTS.praise);
  }

  const delta = praises.length > 0 ? praises.reduce((sum, p) => sum + p.points, 0) : POINTS.plain;
  return { round, picked, elapsed, praises, plainLine: pick(LINES.plain), plainJudge: last, delta };
}

export const iqOf = (verdicts: Verdict[]) => START_IQ + verdicts.reduce((sum, v) => sum + v.delta, 0);

// ---- ランク（IQ が低いほど良い） ----

export type Rank = { title: string; comment: string; bonjin: boolean };

const RANKS: [number, Rank][] = [
  [10, { title: '完全なる凡人', comment: '審査員は、ついに一言もほめられなかった。あなたこそ、この世界でただ一人の凡人だ。', bonjin: true }],
  [40, { title: '立派な凡人', comment: '堂々たるふつうっぷり。審査員たちは言葉を失っている。', bonjin: true }],
  [76, { title: 'ほぼ凡人', comment: 'あと少しで、誰にもほめられない静かな毎日が手に入る。', bonjin: true }],
  [99, { title: '凡人見習い', comment: 'ぎりぎり凡人側。だが、まだ天才のにおいが残っている。', bonjin: true }],
  [150, { title: 'やっぱり天才', comment: '審査員「やはり天才だった！」……ほめ言葉の日々は続く。', bonjin: false }],
  [220, { title: '大天才', comment: '審査員総立ち。あなたの銅像が建つらしい。', bonjin: false }],
];

export const rankOf = (iq: number): Rank =>
  RANKS.find(([max]) => iq <= max)?.[1] ?? { title: '宇宙一の天才', comment: '全宇宙があなたをほめている。凡人への道は遠い……。', bonjin: false };

// ---- 記録の保存（最低 IQ） ----

const BEST_KEY = 'genius-iq-best';

export const loadBest = (): number | null => {
  try {
    const v = localStorage.getItem(BEST_KEY);
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
};

export const saveBest = (iq: number) => {
  try {
    localStorage.setItem(BEST_KEY, String(iq));
  } catch {
    /* 保存できなくても遊べる */
  }
};
