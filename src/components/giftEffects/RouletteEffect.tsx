import { useEffect, useMemo, useRef, useState } from 'react';
import { pickShown, type EffectProps } from './types';

// 演出: クリスマスルーレット。名前の書かれた円盤が回って、針の位置で止まる。

const R = 140;
const COLORS = ['#c0392b', '#1e7a46', '#d4a017', '#f4efe6'];
const SPIN_MS = 4800;

export default function RouletteEffect({ receiver, candidates, sound, onDone }: EffectProps) {
  // 円盤の区切り（人数が少ないときは繰り返して 8 枠以上にする）
  const { sectors, target } = useMemo(() => {
    const shown = pickShown(candidates, receiver, 12);
    const list: string[] = [];
    while (list.length < 8) list.push(...shown);
    const hits = list.flatMap((name, i) => (name === receiver ? [i] : []));
    return { sectors: list, target: hits[Math.floor(Math.random() * hits.length)] };
  }, [candidates, receiver]);

  const [angle, setAngle] = useState(0);
  const [stopped, setStopped] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const size = 360 / sectors.length;
    // 当たりの枠の中心を真上に持ってくる角度 + 何周か + 枠の中でのずれ
    const jitter = (Math.random() - 0.5) * size * 0.7;
    const end = 360 * 6 + (360 - (target + 0.5) * size) + jitter;
    const start = performance.now();
    let lastSector = 0;
    let raf = 0;
    let timer = 0;
    const loop = () => {
      const t = Math.min(1, (performance.now() - start) / SPIN_MS);
      const eased = 1 - (1 - t) ** 4;
      const a = end * eased;
      setAngle(a);
      const sector = Math.floor(a / size);
      if (sector !== lastSector) {
        lastSector = sector;
        sound.tick();
      }
      if (t < 1) raf = requestAnimationFrame(loop);
      else {
        setStopped(true);
        sound.bell(1568);
        timer = window.setTimeout(() => doneRef.current(), 900);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectors, target]);

  const size = 360 / sectors.length;
  const point = (deg: number, r: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return [Math.cos(rad) * r, Math.sin(rad) * r];
  };

  return (
    <div className="gx-roulette">
      <svg viewBox="-160 -170 320 330" className="gx-roulette-svg">
        <g style={{ transform: `rotate(${angle}deg)` }}>
          {sectors.map((name, i) => {
            const [x1, y1] = point(i * size, R);
            const [x2, y2] = point((i + 1) * size, R);
            const [tx, ty] = point((i + 0.5) * size, R * 0.62);
            const fill = COLORS[i % COLORS.length];
            const hit = stopped && i === target;
            return (
              <g key={i}>
                <path
                  d={`M0 0 L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z`}
                  fill={fill}
                  stroke="#fff8e7"
                  strokeWidth="2"
                  className={hit ? 'gx-roulette-hit' : undefined}
                />
                <text
                  x={tx}
                  y={ty}
                  transform={`rotate(${(i + 0.5) * size - 90} ${tx} ${ty})`}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={fill === '#f4efe6' || fill === '#d4a017' ? '#3a2a1a' : '#fff'}
                  fontSize={sectors.length > 12 ? 11 : 14}
                  fontWeight="700"
                >
                  {name.length > 6 ? `${name.slice(0, 5)}…` : name}
                </text>
              </g>
            );
          })}
        </g>
        <circle r={R + 6} fill="none" stroke="#d4a017" strokeWidth="8" />
        {Array.from({ length: 16 }, (_, i) => {
          const [x, y] = point(i * 22.5, R + 6);
          return <circle key={i} cx={x} cy={y} r="3.5" fill={i % 2 ? '#fff6c8' : '#ffd84d'} className="gx-roulette-lamp" />;
        })}
        <circle r="22" fill="#1e7a46" stroke="#d4a017" strokeWidth="4" />
        <text y="2" textAnchor="middle" dominantBaseline="middle" fontSize="20">
          ⭐
        </text>
        <path d={`M-13 ${-R - 26} L13 ${-R - 26} L0 ${-R + 8} Z`} fill="#fff" stroke="#c0392b" strokeWidth="3" />
      </svg>
    </div>
  );
}
