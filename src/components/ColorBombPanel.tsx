import type { Wire } from '../lib/colorBomb';

// 爆弾の配線。左右の端子の間を色つきのコードがうねって渡る。タップで切る。
// 解除・爆発のあとは、答え合わせのために各コードの色名とカラーコードを表示する。

type Props = {
  wires: Wire[];
  cut: Set<number>;
  reveal: boolean;
  mistake: number | null;
  answer: number | null;
  onCut: (id: number) => void;
};

const W = 320;
const ROW = 46;
const TOP = 30;
const LEFT = 26;
const RIGHT = W - 26;
const GAP = 12; // 切れ目の幅の半分

const wavePath = (id: number, y: number) => {
  // 配線ごとにうねり方を変える（毎回同じ形になるよう id から決める）
  const a = ((id * 37) % 23) - 11;
  const b = ((id * 53) % 19) - 9;
  return `M${LEFT} ${y} C ${LEFT + 80} ${y + a * 2}, ${RIGHT - 110} ${y + b * 2.4}, ${RIGHT} ${y}`;
};

export default function ColorBombPanel({ wires, cut, reveal, mistake, answer, onCut }: Props) {
  const height = TOP * 2 + ROW * (wires.length - 1);
  const mid = W / 2;
  return (
    <svg className="cb-panel" viewBox={`0 0 ${W} ${height}`} role="group" aria-label="爆弾の配線">
      <defs>
        <clipPath id="cb-left">
          <rect x="0" y="0" width={mid - GAP} height={height} />
        </clipPath>
        <clipPath id="cb-right">
          <rect x={mid + GAP} y="0" width={W} height={height} />
        </clipPath>
      </defs>
      <rect className="cb-terminal" x="6" y="8" width="20" height={height - 16} rx="6" />
      <rect className="cb-terminal" x={W - 26} y="8" width="20" height={height - 16} rx="6" />
      {wires.map((w, i) => {
        const y = TOP + i * ROW;
        const d = wavePath(w.id, y);
        const isCut = cut.has(w.id);
        const cls = [
          'cb-wire',
          isCut ? 'is-cut' : '',
          w.id === mistake ? 'is-mistake' : '',
          reveal && w.id === answer ? 'is-answer' : '',
        ].join(' ');
        const strokes = (
          <>
            <path d={d} className="cb-wire-outline" />
            <path d={d} className="cb-wire-core" stroke={w.color.hex} />
            <path d={d} className="cb-wire-shine" />
          </>
        );
        return (
          <g key={w.id} className={cls}>
            {isCut ? (
              <>
                <g clipPath="url(#cb-left)" className="cb-wire-half-left" style={{ transformOrigin: `${LEFT}px ${y}px` }}>
                  {strokes}
                </g>
                <g clipPath="url(#cb-right)" className="cb-wire-half-right" style={{ transformOrigin: `${RIGHT}px ${y}px` }}>
                  {strokes}
                </g>
              </>
            ) : (
              strokes
            )}
            <circle cx={LEFT} cy={y} r="5" className="cb-pin" />
            <circle cx={RIGHT} cy={y} r="5" className="cb-pin" />
            {!isCut && !reveal && (
              <path
                d={d}
                className="cb-wire-hit"
                onPointerDown={(e) => {
                  e.preventDefault();
                  onCut(w.id);
                }}
              />
            )}
            {reveal && (
              <text x={mid} y={y - 12} className="cb-wire-label">
                {w.color.name === w.color.hex.toUpperCase()
                  ? w.color.name
                  : `${w.color.name}${w.color.yomi ? `（${w.color.yomi}）` : ''} ${w.color.hex.toUpperCase()}`}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
