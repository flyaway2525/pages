import type { ColorDef } from './colorBombData';
import { WAIRO_TSV } from './wairoData';

// 和色大辞典の 465 色を読み込み、色の近さや系統を計算する。

export const WAIRO: ColorDef[] = WAIRO_TSV.trim()
  .split('\n')
  .map((line) => {
    const [name, yomi, hex] = line.split('\t');
    return { name, yomi, hex };
  });

/** 図鑑のキー（同じ色名で読みが違うものがあるので、名前と読みの組で区別する） */
export const dexKey = (col: ColorDef) => `${col.name}/${col.yomi ?? ''}`;

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** 2 色の近さ（RGB のユークリッド距離。0 = 同じ色、最大 約 441） */
export const colorDistance = (a: string, b: string) => {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return Math.hypot(r1 - r2, g1 - g2, b1 - b2);
};

const hsl = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return { h: (h * 60 + 360) % 360, s, l };
};

export type Family = 'red' | 'yellow' | 'green' | 'blue' | 'purple' | 'neutral';

/** 色の系統（色相・彩度・明度でざっくり分ける） */
export const family = (hex: string): Family => {
  const { h, s, l } = hsl(hex);
  if (s < 0.15 || l < 0.1 || l > 0.95) return 'neutral';
  if (h < 15 || h >= 330) return 'red';
  if (h < 65) return 'yellow';
  if (h < 165) return 'green';
  if (h < 250) return 'blue';
  return 'purple';
};

export const wairoOf = (...families: Family[]) => WAIRO.filter((col) => families.includes(family(col.hex)));

const FAMILY_ORDER: Family[] = ['red', 'yellow', 'green', 'blue', 'purple', 'neutral'];

/** 図鑑の並び: 系統ごと（赤→黄→緑→青→紫→無彩色）、その中は色相と明るさの順 */
export const WAIRO_BY_HUE: ColorDef[] = [...WAIRO].sort((a, b) => {
  const fa = FAMILY_ORDER.indexOf(family(a.hex));
  const fb = FAMILY_ORDER.indexOf(family(b.hex));
  if (fa !== fb) return fa - fb;
  const ha = hsl(a.hex);
  const hb = hsl(b.hex);
  if (fa === FAMILY_ORDER.length - 1) return hb.l - ha.l;
  const shift = (h: number) => (h + 30) % 360; // 赤が 0 度をまたぐので少しずらす
  return shift(ha.h) - shift(hb.h) || hb.l - ha.l;
});
