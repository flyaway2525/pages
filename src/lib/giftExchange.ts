// プレゼント交換くじ: 誰が誰にプレゼントを渡すかを決める。
//
// 決まりごと
// - 自分には渡さない
// - 1 人ずつ発表する（発表の順番もくじで決める）
// - 最後の 2 人の段階で結果が分かりきらない: 残りの 2 人が、残りのもらう人に含まれないようにする。
//   こうすると最後の 2 人はどちらの組み合わせもありえて、最後まで五分五分になる
// - それより前の段階でも、できるだけ「この人はもうこの人に渡すしかない」状態を作らない
//
// 公平さ: 条件を満たす（順番, 組み合わせ）の中から一様に選ぶ（条件に合うまで引き直す）。
// 条件はどれも名前の入れかえに対して対称なので、A さんが B さんに渡す確率はどの組でも同じ 1/(人数-1)。

export const MIN_MEMBERS = 4;
export const MAX_MEMBERS = 50;

export type Plan = {
  /** 発表の順番（渡す人の番号） */
  order: number[];
  /** to[渡す人] = もらう人 */
  to: number[];
};

const shuffle = <T,>(items: T[]): T[] => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** 渡してはいけない相手か（自分自身。最後の 2 人どうしもだめ） */
const forbidden = (order: number[], giver: number, receiver: number) => {
  if (giver === receiver) return true;
  const n = order.length;
  const lastTwo = [order[n - 1], order[n - 2]];
  return lastTwo.includes(giver) && lastTwo.includes(receiver);
};

/** 残りの渡す人と、残りのもらう人で、決まりを守った組み合わせが作れるか（二部グラフの完全マッチング） */
function canComplete(order: number[], givers: number[], receivers: number[]) {
  const match = new Map<number, number>(); // もらう人 → 渡す人
  const tryAssign = (g: number, seen: Set<number>): boolean => {
    for (const r of receivers) {
      if (seen.has(r) || forbidden(order, g, r)) continue;
      seen.add(r);
      const holder = match.get(r);
      if (holder === undefined || tryAssign(holder, seen)) {
        match.set(r, g);
        return true;
      }
    }
    return false;
  };
  return givers.every((g) => tryAssign(g, new Set()));
}

/** 発表のどの段階でも、いま発表する人に 2 通り以上の可能性が残っているか（最後の 1 人は除く） */
function neverForced(plan: Plan) {
  const { order, to } = plan;
  const left = new Set(order);
  for (let k = 0; k < order.length - 1; k++) {
    const giver = order[k];
    const rest = order.slice(k + 1);
    let options = 0;
    for (const r of left) {
      if (forbidden(order, giver, r)) continue;
      const others = [...left].filter((x) => x !== r);
      if (canComplete(order, rest, others) && ++options >= 2) break;
    }
    if (options < 2) return false;
    left.delete(to[giver]);
  }
  return true;
}

/** 決まりを守る（順番, 組み合わせ）を 1 つ、かたよりなく選ぶ */
export function makePlan(n: number): Plan {
  if (n < MIN_MEMBERS) throw new Error(`${MIN_MEMBERS} 人以上必要です`);
  const people = Array.from({ length: n }, (_, i) => i);
  let fallback: Plan | null = null;
  for (let tries = 0; tries < 20000; tries++) {
    const order = shuffle(people);
    const to = shuffle(people);
    if (people.some((g) => forbidden(order, g, to[g]))) continue;
    const plan = { order, to };
    fallback ??= plan;
    if (neverForced(plan)) return plan;
  }
  // 4 人のときなど、途中で 1 回も確定させないのは無理なことがある。最後の 2 人の条件だけは必ず守る
  return fallback!;
}

/** 発表済みの人数から、残っている「もらう人」 */
export const remainingReceivers = (plan: Plan, revealed: number) => {
  const taken = new Set(plan.order.slice(0, revealed).map((g) => plan.to[g]));
  return plan.order.filter((p) => !taken.has(p)).sort((a, b) => a - b);
};

// ---- 保存（メンバーと、途中の発表） ----

export type Session = { members: string[]; plan: Plan | null; revealed: number; effect: string };

const KEY = 'gift-exchange-session';

export const loadSession = (): Session => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null;
    if (s && Array.isArray(s.members)) return { members: s.members, plan: s.plan ?? null, revealed: s.revealed ?? 0, effect: s.effect ?? 'random' };
  } catch {
    /* 読めなければ最初から */
  }
  return { members: [], plan: null, revealed: 0, effect: 'random' };
};

export const saveSession = (s: Session) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* 保存できなくても使える */
  }
};
