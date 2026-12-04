import { useCallback, useEffect, useRef, useState } from 'react';
import { TIME_LIMIT, judge, makeTest, type Verdict } from '../lib/geniusIq';

// 1 回のテストの進行: 出題 → 回答（または時間切れ）→ 審査員の反応 → 次の問題。

type Phase = 'answering' | 'reacting';

export function useGeniusIqTest(handlers: { onTick?: () => void; onFinish: (verdicts: Verdict[]) => void }) {
  const [rounds] = useState(makeTest);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('answering');
  const [verdicts, setVerdicts] = useState<Verdict[]>([]);
  const [remaining, setRemaining] = useState(TIME_LIMIT);
  const startRef = useRef(0);
  const handlersRef = useRef(handlers);
  useEffect(() => {
    handlersRef.current = handlers;
  });

  const answer = useCallback(
    (picked: number | null) => {
      if (phase !== 'answering') return;
      const elapsed = Math.min(performance.now() - startRef.current, TIME_LIMIT);
      setVerdicts((v) => [...v, judge(rounds[index], picked, elapsed)]);
      setPhase('reacting');
    },
    [phase, rounds, index],
  );

  // 問題が出たら時間を計り始める
  useEffect(() => {
    if (phase !== 'answering') return;
    startRef.current = performance.now();
    setRemaining(TIME_LIMIT);
    let lastSecond = Math.ceil(TIME_LIMIT / 1000);
    let raf = 0;
    const loop = () => {
      const left = Math.max(0, TIME_LIMIT - (performance.now() - startRef.current));
      setRemaining(left);
      const sec = Math.ceil(left / 1000);
      if (sec < lastSecond) {
        lastSecond = sec;
        if (sec <= 3 && sec > 0) handlersRef.current.onTick?.();
      }
      if (left <= 0) {
        answer(null);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, index, answer]);

  const next = useCallback(() => {
    if (index + 1 >= rounds.length) {
      handlersRef.current.onFinish(verdicts);
      return;
    }
    setIndex((i) => i + 1);
    setPhase('answering');
  }, [index, rounds.length, verdicts]);

  return {
    round: rounds[index],
    index,
    total: rounds.length,
    phase,
    verdicts,
    /** いま反応している問題の評価 */
    verdict: phase === 'reacting' ? verdicts[verdicts.length - 1] : null,
    remaining,
    answer,
    next,
  };
}
