import AmidaEffect from './AmidaEffect';
import PresentsEffect from './PresentsEffect';
import RouletteEffect from './RouletteEffect';
import type { Effect } from './types';

// 演出の一覧。新しい演出はここに足す（目標 50 種類）。
export const EFFECTS: Effect[] = [
  { id: 'roulette', name: 'クリスマスルーレット', emoji: '🎡', Component: RouletteEffect },
  { id: 'presents', name: 'プレゼントボックス', emoji: '🎁', Component: PresentsEffect },
  { id: 'amida', name: 'あみだくじ', emoji: '🪜', Component: AmidaEffect },
];

export const RANDOM_EFFECT = 'random';

/** 選ばれた演出（おまかせなら、前回と違うものをランダムに） */
export const chooseEffect = (id: string, previous?: string): Effect => {
  const fixed = EFFECTS.find((e) => e.id === id);
  if (fixed) return fixed;
  const pool = EFFECTS.length > 1 ? EFFECTS.filter((e) => e.id !== previous) : EFFECTS;
  return pool[Math.floor(Math.random() * pool.length)];
};

export type { Effect, EffectProps } from './types';
