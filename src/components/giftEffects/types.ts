import type { ComponentType } from 'react';
import type { GiftSound } from '../../hooks/useGiftSound';

// 演出の共通の形。演出は「receiver に決まる」ところまでを見せて、終わったら onDone を呼ぶ。

export type EffectProps = {
  giver: string;
  receiver: string;
  /** まだもらっていない人（receiver を含む。giver は含まない） */
  candidates: string[];
  sound: GiftSound;
  onDone: () => void;
};

export type Effect = { id: string; name: string; emoji: string; Component: ComponentType<EffectProps> };

export const shuffle = <T,>(items: T[]): T[] => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** 画面に並べきれないとき、receiver を必ず含めて max 人まで選ぶ */
export const pickShown = (candidates: string[], receiver: string, max: number) =>
  shuffle([receiver, ...shuffle(candidates.filter((c) => c !== receiver)).slice(0, max - 1)]);
