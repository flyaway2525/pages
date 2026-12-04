import { useEffect, useMemo, useRef, useState } from 'react';
import { pickShown, shuffle, type EffectProps } from './types';

// 演出: あみだくじ。上の ★ から線をたどって、下の名前にたどり着く。

const W = 320;
const TOP = 40;
const BOTTOM = 330;
const LEVELS = 11;
const DRAW_MS = 4200;

type Rung = { level: number; col: number }; // col と col+1 をつなぐ横線

export default function AmidaEffect({ giver, receiver, candidates, sound, onDone }: EffectProps) {
  const { cols, rungs, start, labels, path, length } = useMemo(() => {
    const shown = pickShown(candidates, receiver, 7);
    const cols = shown.length;
    const rungs: Rung[] = [];
    for (let level = 0; level < LEVELS; level++) {
      for (let col = 0; col < cols - 1; col++) {
        const prev = rungs.some((r) => r.level === level && r.col === col - 1);
        if (!prev && Math.random() < 0.45) rungs.push({ level, col });
      }
    }
    const start = Math.floor(Math.random() * cols);
    const x = (c: number) => ((c + 0.5) * W) / cols;
    const y = (l: number) => TOP + ((l + 1) * (BOTTOM - TOP)) / (LEVELS + 1);
    // 上からたどる
    let c = start;
    const path: [number, number][] = [[x(c), TOP]];
    for (let level = 0; level < LEVELS; level++) {
      const left = rungs.some((r) => r.level === level && r.col === c - 1);
      const right = rungs.some((r) => r.level === level && r.col === c);
      if (left || right) {
        path.push([x(c), y(level)]);
        c += left ? -1 : 1;
        path.push([x(c), y(level)]);
      }
    }
    path.push([x(c), BOTTOM]);
    // たどり着いた列に receiver、ほかの列にほかの人
    const others = shuffle(shown.filter((n) => n !== receiver));
    const labels = Array.from({ length: cols }, (_, i) => (i === c ? receiver : others.pop()!));
    let length = 0;
    for (let i = 1; i < path.length; i++) length += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
    return { cols, rungs, start, labels, path, length, end: c };
  }, [candidates, receiver]);

  const [drawn, setDrawn] = useState(0);
  const [finished, setFinished] = useState(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const begin = performance.now() + 500;
    let raf = 0;
    let timer = 0;
    let corners = 0;
    // 曲がり角ごとに「カチッ」
    const cornerAt: number[] = [];
    let acc = 0;
    for (let i = 1; i < path.length; i++) {
      acc += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      cornerAt.push(acc);
    }
    const loop = () => {
      const t = Math.max(0, Math.min(1, (performance.now() - begin) / DRAW_MS));
      const d = length * t;
      setDrawn(d);
      while (corners < cornerAt.length - 1 && d >= cornerAt[corners]) {
        corners++;
        sound.tick();
      }
      if (t < 1) raf = requestAnimationFrame(loop);
      else {
        setFinished(true);
        sound.bell(1319);
        timer = window.setTimeout(() => doneRef.current(), 1200);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, length]);

  const x = (c: number) => ((c + 0.5) * W) / cols;
  const y = (l: number) => TOP + ((l + 1) * (BOTTOM - TOP)) / (LEVELS + 1);
  const points = path.map(([px, py]) => `${px},${py}`).join(' ');
  const font = cols > 5 ? 11 : 14;

  return (
    <div className="gx-amida">
      <svg viewBox={`0 0 ${W} 380`} className="gx-amida-svg">
        {Array.from({ length: cols }, (_, c) => (
          <line key={c} x1={x(c)} y1={TOP} x2={x(c)} y2={BOTTOM} className="gx-amida-line" />
        ))}
        {rungs.map((r, i) => (
          <line key={i} x1={x(r.col)} y1={y(r.level)} x2={x(r.col + 1)} y2={y(r.level)} className="gx-amida-line" />
        ))}
        <polyline
          points={points}
          className="gx-amida-path"
          strokeDasharray={length}
          strokeDashoffset={length - drawn}
        />
        <text x={x(start)} y={TOP - 14} textAnchor="middle" className="gx-amida-start">
          ★ {giver.length > 6 ? `${giver.slice(0, 5)}…` : giver}
        </text>
        {labels.map((name, c) => {
          const hit = finished && name === receiver;
          return (
            <text
              key={c}
              x={x(c)}
              y={BOTTOM + 26}
              textAnchor="middle"
              fontSize={font}
              className={`gx-amida-label${hit ? ' is-hit' : ''}${finished ? ' is-open' : ''}`}
            >
              {finished ? (name.length > 5 ? `${name.slice(0, 4)}…` : name) : '？'}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
