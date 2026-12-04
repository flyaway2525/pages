import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { pickShown, type EffectProps } from './types';

// 演出: プレゼントボックス。スポットライトが箱から箱へ移って、止まった箱がガタガタ揺れて開く。

const BOX_COLORS = [
  ['#c0392b', '#ffd84d'],
  ['#1e7a46', '#ff6b6b'],
  ['#2a5db0', '#f4efe6'],
  ['#d4a017', '#c0392b'],
  ['#8e44ad', '#ffd84d'],
  ['#e67e22', '#1e7a46'],
];

type Stage = 'hop' | 'shake' | 'open';

export default function PresentsEffect({ receiver, candidates, sound, onDone }: EffectProps) {
  const boxes = useMemo(() => pickShown(candidates, receiver, 9), [candidates, receiver]);
  const target = boxes.indexOf(receiver);
  const [light, setLight] = useState(-1);
  const [stage, setStage] = useState<Stage>('hop');
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    // スポットライトの移り先を前もって決める（だんだん遅くなって target で止まる）
    const hops: number[] = [];
    let cur = -1;
    const count = 14 + Math.floor(Math.random() * 5);
    for (let i = 0; i < count - 1; i++) {
      let next = Math.floor(Math.random() * boxes.length);
      if (next === cur) next = (next + 1) % boxes.length;
      // 最後の 1 つ前に target を踏まないように
      if (i === count - 2 && next === target) next = (next + 1) % boxes.length;
      hops.push(next);
      cur = next;
    }
    hops.push(target);

    const timers: number[] = [];
    let at = 200;
    hops.forEach((h, i) => {
      at += 80 + (i / hops.length) ** 2.2 * 520;
      timers.push(
        window.setTimeout(() => {
          setLight(h);
          sound.tick();
        }, at),
      );
    });
    timers.push(
      window.setTimeout(() => {
        setStage('shake');
        sound.roll();
      }, at + 500),
    );
    timers.push(
      window.setTimeout(() => {
        setStage('open');
        sound.stopRoll();
        sound.pop();
      }, at + 2100),
    );
    timers.push(window.setTimeout(() => doneRef.current(), at + 3300));
    return () => {
      timers.forEach(clearTimeout);
      sound.stopRoll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boxes, target]);

  return (
    <div className={`gx-presents is-${stage}`} data-count={boxes.length}>
      {boxes.map((name, i) => {
        const [box, ribbon] = BOX_COLORS[i % BOX_COLORS.length];
        const lit = light === i;
        const cls = ['gx-box'];
        if (lit) cls.push('is-lit');
        if (lit && stage === 'shake') cls.push('is-shaking');
        if (lit && stage === 'open') cls.push('is-open');
        if (stage !== 'hop' && !lit) cls.push('is-out');
        return (
          <div key={i} className={cls.join(' ')} style={{ '--box': box, '--ribbon': ribbon } as CSSProperties}>
            {lit && stage === 'open' && <span className="gx-box-name">{name}</span>}
            <span className="gx-box-lid" />
            <span className="gx-box-body" />
          </div>
        );
      })}
    </div>
  );
}
