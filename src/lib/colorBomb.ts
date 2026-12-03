// 色彩検定爆弾処理班: 色のデータ、レベル、1 回分の爆弾（配線と指示）の作り方。
// 色の値は JIS 慣用色名・伝統色名の一般的な近似値（色見本によって多少の違いがある）。

export type ColorDef = { name: string; hex: string };

const c = (name: string, hex: string): ColorDef => ({ name, hex });

export const BASIC = [
  c('赤色', '#d7003a'),
  c('青色', '#0068b7'),
  c('黄色', '#ffdc00'),
  c('緑色', '#00a95f'),
  c('白色', '#f5f5f5'),
  c('黒色', '#222222'),
];

export const MIDDLE = [
  c('橙色', '#ee7800'),
  c('紫色', '#884898'),
  c('桃色', '#f09199'),
  c('水色', '#bce2e8'),
  c('茶色', '#965042'),
  c('灰色', '#7d7d7d'),
];

/** 純色のカラーコード（似たものが並ぶので見分けが要る） */
export const WEB = [
  '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#00ffff', '#ff00ff',
  '#ff8000', '#80ff00', '#0080ff', '#8000ff', '#ff0080', '#00ff80',
].map((hex) => c(hex.toUpperCase(), hex));

export const TRADITIONAL = [
  c('鈍色', '#727171'),
  c('浅葱色', '#00a3af'),
  c('萌黄色', '#aacf53'),
  c('茜色', '#b7282e'),
  c('藍色', '#165e83'),
  c('山吹色', '#f8b500'),
  c('鶯色', '#928c36'),
  c('臙脂色', '#b94047'),
  c('群青色', '#4c6cb3'),
  c('朱色', '#eb6101'),
  c('若竹色', '#68be8d'),
  c('利休鼠', '#888e7e'),
];

/** 「A ではなく B」用の、まぎらわしい組 */
export const LOOKALIKES: [ColorDef, ColorDef][] = [
  [c('橙色', '#ee7800'), c('オレンジ色', '#f39800')],
  [c('紺色', '#223a70'), c('藍色', '#165e83')],
  [c('桃色', '#f09199'), c('ピンク', '#f5b2b2')],
  [c('鈍色', '#727171'), c('鼠色', '#949495')],
  [c('茜色', '#b7282e'), c('臙脂色', '#b94047')],
  [c('朱色', '#eb6101'), c('緋色', '#d3381c')],
  [c('浅葱色', '#00a3af'), c('水色', '#bce2e8')],
  [c('萌黄色', '#aacf53'), c('若竹色', '#68be8d')],
];

export type OrderKind = 'name' | 'hex' | 'not';

export type Level = {
  id: number;
  title: string;
  description: string;
  pool: ColorDef[];
  kinds: OrderKind[];
  /** 'not' で使う組の数 */
  pairs: number;
  wires: number;
  cuts: number;
  seconds: number;
};

export const LEVELS: Level[] = [
  { id: 1, title: '基本の六色', description: '赤・青・黄…まずは肩ならし', pool: BASIC, kinds: ['name'], pairs: 0, wires: 4, cuts: 3, seconds: 30 },
  { id: 2, title: '中間色', description: '橙・紫・桃…色が増える', pool: [...BASIC, ...MIDDLE], kinds: ['name'], pairs: 0, wires: 5, cuts: 3, seconds: 25 },
  { id: 3, title: 'カラーコード', description: '「#00FF00 を切れ」', pool: WEB, kinds: ['hex'], pairs: 0, wires: 6, cuts: 3, seconds: 25 },
  { id: 4, title: '伝統色', description: '鈍色・浅葱・萌黄…', pool: TRADITIONAL, kinds: ['name'], pairs: 0, wires: 6, cuts: 3, seconds: 30 },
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

const sameColor = (a: ColorDef, b: ColorDef) => a.name === b.name || a.hex.toLowerCase() === b.hex.toLowerCase();

/** 配線を作る。色はすべて別々（指示で 1 本に決まるように） */
export function makeWires(level: Level): Wire[] {
  const picked: { color: ColorDef; partner?: ColorDef }[] = [];
  const has = (col: ColorDef) => picked.some((p) => sameColor(p.color, col));
  if (level.kinds.includes('not')) {
    for (const [a, b] of shuffle(LOOKALIKES)) {
      if (picked.length >= level.pairs * 2) break;
      if (has(a) || has(b)) continue;
      picked.push({ color: a, partner: b }, { color: b, partner: a });
    }
  }
  for (const col of shuffle(level.pool)) {
    if (picked.length >= level.wires) break;
    if (!has(col)) picked.push({ color: col });
  }
  return shuffle(picked).map((p, id) => ({ id, ...p }));
}

const say = (kind: OrderKind, target: ColorDef, decoy?: ColorDef) => {
  if (kind === 'hex') return `カラーコード ${target.hex.toUpperCase()} のコードを切れ！`;
  if (kind === 'not' && decoy) return `${decoy.name}ではなく、${target.name}を切れ！`;
  return `${target.name}のコードを切れ！`;
};

/** 残っている配線から、次に切る 1 本と指示を決める */
export function nextOrder(level: Level, wires: Wire[], cut: Set<number>): Order | null {
  const alive = wires.filter((w) => !cut.has(w.id));
  if (alive.length === 0) return null;
  const pairable = alive.filter((w) => w.partner && alive.some((o) => sameColor(o.color, w.partner!)));
  const kinds = level.kinds.filter((k) => k !== 'not' || pairable.length > 0);
  // 組が残っていれば、ひっかけ問題を優先して出す（総合試験では半々）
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

// ---- 進み具合の保存 ----

export type Progress = Record<number, number>; // レベル番号 → クリア回数

const PROGRESS_KEY = 'color-bomb-progress';
export const INTRO_KEY = 'color-bomb-intro-seen';

export const loadProgress = (): Progress => {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}') as Progress;
  } catch {
    return {};
  }
};

export const saveProgress = (p: Progress) => {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    /* 保存できなくても遊べる */
  }
};

/** レベルが遊べるか（ひとつ前のレベルを規定回数クリアしていれば解放） */
export const isUnlocked = (p: Progress, levelId: number) => levelId === 1 || (p[levelId - 1] ?? 0) >= CLEARS_TO_UNLOCK;
