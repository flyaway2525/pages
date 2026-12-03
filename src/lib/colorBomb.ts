// 色彩検定爆弾処理班: ジャンルとレベル、1 回分の爆弾（配線と指示）の作り方、進み具合の保存。
import { BASIC, LOOKALIKES, MIDDLE, TRADITIONAL, WEB, type ColorDef } from './colorBombData';
import { WAIRO, WAIRO_BY_HUE, colorDistance, dexKey, wairoOf } from './wairo';

export type { ColorDef } from './colorBombData';

export type OrderKind = 'name' | 'yomi' | 'hex' | 'not';

export type Level = {
  id: number;
  title: string;
  description: string;
  pool: ColorDef[];
  kinds: OrderKind[];
  /** 'not' で使う組の数 */
  pairs?: number;
  wires: number;
  cuts: number;
  seconds: number;
  /** 配線どうしの最低限の色の差（RGB 距離）。大きいほど見分けやすい */
  minGap?: number;
  /** true なら、ある色に近い色ばかりを集める（そっくりさん問題） */
  near?: boolean;
};

export type Genre = { id: string; title: string; description: string; levels: Level[] };

const BASIC_LEVELS: Level[] = [
  { id: 1, title: '基本の六色', description: '赤・青・黄…まずは肩ならし', pool: BASIC, kinds: ['name'], wires: 4, cuts: 3, seconds: 30 },
  { id: 2, title: '中間色', description: '橙・紫・桃…色が増える', pool: [...BASIC, ...MIDDLE], kinds: ['name'], wires: 5, cuts: 3, seconds: 25 },
  { id: 3, title: 'カラーコード', description: '「#00FF00 を切れ」', pool: WEB, kinds: ['hex'], wires: 6, cuts: 3, seconds: 25 },
  { id: 4, title: '伝統色', description: '鈍色・浅葱・萌黄…', pool: TRADITIONAL, kinds: ['name'], wires: 6, cuts: 3, seconds: 30 },
  { id: 5, title: '似て非なる色', description: '「橙色ではなく、オレンジ色を切れ」', pool: [...MIDDLE, ...TRADITIONAL], kinds: ['not'], pairs: 3, wires: 7, cuts: 3, seconds: 30 },
  {
    id: 6,
    title: '総合試験',
    description: '色名・コード・ひっかけ、全部まざる',
    pool: [...BASIC, ...MIDDLE, ...TRADITIONAL],
    kinds: ['name', 'hex', 'not'],
    pairs: 2,
    wires: 7,
    cuts: 4,
    seconds: 30,
  },
];

const WAIRO_LEVELS: Level[] = [
  { id: 101, title: '紅の巻', description: '赤・桃の和色', pool: wairoOf('red'), kinds: ['name'], wires: 5, cuts: 3, seconds: 30, minGap: 60 },
  { id: 102, title: '黄金の巻', description: '橙・茶・黄の和色', pool: wairoOf('yellow'), kinds: ['name'], wires: 5, cuts: 3, seconds: 30, minGap: 60 },
  { id: 103, title: '翠の巻', description: '緑・青の和色', pool: wairoOf('green', 'blue'), kinds: ['name'], wires: 5, cuts: 3, seconds: 30, minGap: 60 },
  { id: 104, title: '紫と墨の巻', description: '紫・鼠・白・黒の和色', pool: wairoOf('purple', 'neutral'), kinds: ['name'], wires: 5, cuts: 3, seconds: 30, minGap: 50 },
  { id: 105, title: '読みの巻', description: '「ときいろのコードを切れ」ひらがなで指示', pool: WAIRO, kinds: ['yomi'], wires: 6, cuts: 3, seconds: 30, minGap: 50 },
  { id: 106, title: '符号の巻', description: '和色をカラーコードで指示', pool: WAIRO, kinds: ['hex'], wires: 6, cuts: 3, seconds: 30, minGap: 45 },
  { id: 107, title: 'そっくりさんの巻', description: 'よく似た色ばかりが並ぶ', pool: WAIRO, kinds: ['name'], wires: 5, cuts: 3, seconds: 35, near: true, minGap: 14 },
  { id: 108, title: '和色皆伝', description: '465 色すべてから、色名・読み・コードで', pool: WAIRO, kinds: ['name', 'yomi', 'hex'], wires: 7, cuts: 5, seconds: 40, minGap: 35 },
];

export const GENRES: Genre[] = [
  { id: 'basic', title: '基本', description: '色彩検定の入門。似た色のひっかけも', levels: BASIC_LEVELS },
  { id: 'wairo', title: '和色大辞典', description: '日本の伝統色 465 色', levels: WAIRO_LEVELS },
];

export const LEVELS: Level[] = GENRES.flatMap((g) => g.levels);
export const genreOf = (levelId: number) => GENRES.find((g) => g.levels.some((l) => l.id === levelId))!;
/** 同じジャンルの次のレベル */
export const nextLevelOf = (levelId: number) => {
  const { levels } = genreOf(levelId);
  return levels[levels.findIndex((l) => l.id === levelId) + 1];
};

/** 同じレベルを何回クリアすると次のレベルに進めるか */
export const CLEARS_TO_UNLOCK = 3;

export type Wire = { id: number; color: ColorDef; partner?: ColorDef };

export type Order = { kind: OrderKind; target: number; text: string; decoy?: ColorDef };

const shuffle = <T,>(items: T[]): T[] => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** 指示で区別できない組（色名・読み・コードのどれかが同じ） */
const clash = (a: ColorDef, b: ColorDef) =>
  a.name === b.name || a.hex.toLowerCase() === b.hex.toLowerCase() || (!!a.yomi && a.yomi === b.yomi);

/** 配線を作る。指示で 1 本に決まるよう、色名・読み・コードはすべて別々 */
export function makeWires(level: Level): Wire[] {
  const picked: { color: ColorDef; partner?: ColorDef }[] = [];
  const fits = (col: ColorDef) =>
    picked.every((p) => !clash(p.color, col) && colorDistance(p.color.hex, col.hex) >= (level.minGap ?? 0));
  if (level.kinds.includes('not')) {
    for (const [a, b] of shuffle(LOOKALIKES)) {
      if (picked.length >= (level.pairs ?? 0) * 2) break;
      if (fits(a) && fits(b)) picked.push({ color: a, partner: b }, { color: b, partner: a });
    }
  }
  let candidates = shuffle(level.pool);
  if (level.near) {
    // ある色を中心に、近い順に並べる（まったく同じ色は clash で除かれる）
    const seed = candidates[0];
    candidates = [...candidates].sort((x, y) => colorDistance(seed.hex, x.hex) - colorDistance(seed.hex, y.hex));
  }
  for (const col of candidates) {
    if (picked.length >= level.wires) break;
    if (fits(col)) picked.push({ color: col });
  }
  return shuffle(picked).map((p, id) => ({ id, ...p }));
}

const say = (kind: OrderKind, target: ColorDef, decoy?: ColorDef) => {
  if (kind === 'hex') return `カラーコード ${target.hex.toUpperCase()} のコードを切れ！`;
  if (kind === 'not' && decoy) return `${decoy.name}ではなく、${target.name}を切れ！`;
  if (kind === 'yomi' && target.yomi) return `${target.yomi}のコードを切れ！`;
  return `${target.name}のコードを切れ！`;
};

/** 残っている配線から、次に切る 1 本と指示を決める */
export function nextOrder(level: Level, wires: Wire[], cut: Set<number>): Order | null {
  const alive = wires.filter((w) => !cut.has(w.id));
  if (alive.length === 0) return null;
  const pairable = alive.filter((w) => w.partner && alive.some((o) => o.color.name === w.partner!.name));
  const kinds = level.kinds.filter((k) => k !== 'not' || pairable.length > 0);
  // 組が残っていれば、ひっかけ問題を出す（ほかの種類もあるレベルでは半々）
  const plain = kinds.filter((k) => k !== 'not');
  const kind: OrderKind =
    kinds.includes('not') && (plain.length === 0 || Math.random() < 0.5) ? 'not' : (shuffle(plain)[0] ?? 'name');
  if (kind === 'not') {
    const w = shuffle(pairable)[0];
    return { kind, target: w.id, decoy: w.partner, text: say(kind, w.color, w.partner) };
  }
  const w = shuffle(alive)[0];
  return { kind, target: w.id, text: say(kind, w.color) };
}

// ---- 進み具合・図鑑の保存 ----

export type Progress = Record<number, number>; // レベル番号 → クリア回数

const PROGRESS_KEY = 'color-bomb-progress';
const DEX_KEY = 'color-bomb-dex';
export const INTRO_KEY = 'color-bomb-intro-seen';

const load = <T,>(key: string, fallback: T): T => {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? fallback;
  } catch {
    return fallback;
  }
};

const store = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 保存できなくても遊べる */
  }
};

export const loadProgress = (): Progress => load<Progress>(PROGRESS_KEY, {});
export const saveProgress = (p: Progress) => store(PROGRESS_KEY, p);

/** 和色図鑑: 正しく切った和色のキー */
export const loadDex = (): Set<string> => new Set(load<string[]>(DEX_KEY, []));
export const saveDex = (dex: Set<string>) => store(DEX_KEY, [...dex]);
export const WAIRO_TOTAL = WAIRO.length;
export { WAIRO, WAIRO_BY_HUE, dexKey };

/** レベルが遊べるか（同じジャンルのひとつ前のレベルを規定回数クリアしていれば解放） */
export const isUnlocked = (p: Progress, levelId: number) => {
  const { levels } = genreOf(levelId);
  const i = levels.findIndex((l) => l.id === levelId);
  return i === 0 || (p[levels[i - 1].id] ?? 0) >= CLEARS_TO_UNLOCK;
};
