import { useCallback, useEffect, useRef, useState } from 'react';
import { makeWires, nextOrder, type Level, type Order, type Wire } from '../lib/colorBomb';

export type RoundStatus = 'playing' | 'cleared' | 'exploded';

export type RoundState = {
  wires: Wire[];
  cut: Set<number>;
  order: Order | null;
  done: number;
  status: RoundStatus;
  /** 失敗したとき: 切ってしまった配線（時間切れなら null） */
  mistake: Wire | null;
  /** 失敗したとき: 本当に切るべきだった配線 */
  answer: Wire | null;
  /** 何度目の爆弾か（作り直すたびに増える） */
  round: number;
};

type Handlers = { onCorrect?: (wire: Wire) => void; onSnip: () => void; onClear: () => void; onBoom: () => void; onTick: (urgent: boolean) => void };

const fresh = (level: Level, round: number): RoundState => {
  const wires = makeWires(level);
  const cut = new Set<number>();
  return { wires, cut, order: nextOrder(level, wires, cut), done: 0, status: 'playing', mistake: null, answer: null, round };
};

export function useColorBombRound(level: Level, handlers: Handlers) {
  const [state, setState] = useState(() => fresh(level, 0));
  const [remaining, setRemaining] = useState(level.seconds * 1000);
  const deadline = useRef(performance.now() + level.seconds * 1000);
  const stateRef = useRef(state);
  stateRef.current = state;
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  const restart = useCallback(() => {
    deadline.current = performance.now() + level.seconds * 1000;
    setRemaining(level.seconds * 1000);
    setState((s) => fresh(level, s.round + 1));
  }, [level]);

  // タイマー（クリア・爆発で止まる）
  useEffect(() => {
    if (state.status !== 'playing') return;
    let raf = 0;
    let lastSecond = Math.ceil((deadline.current - performance.now()) / 1000);
    const loop = () => {
      const left = Math.max(0, deadline.current - performance.now());
      setRemaining(left);
      const sec = Math.ceil(left / 1000);
      if (sec !== lastSecond && left > 0) {
        lastSecond = sec;
        handlersRef.current.onTick(sec <= 5);
      }
      if (left <= 0) {
        const s = stateRef.current;
        handlersRef.current.onBoom();
        setState({ ...s, status: 'exploded', answer: s.wires.find((w) => w.id === s.order?.target) ?? null });
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state.status, state.round]);

  const cutWire = useCallback(
    (id: number) => {
      const s = stateRef.current;
      if (s.status !== 'playing' || s.cut.has(id) || !s.order) return;
      const cut = new Set(s.cut).add(id);
      const wire = s.wires.find((w) => w.id === id) ?? null;
      if (id !== s.order.target) {
        handlersRef.current.onSnip();
        handlersRef.current.onBoom();
        setState({ ...s, cut, status: 'exploded', mistake: wire, answer: s.wires.find((w) => w.id === s.order?.target) ?? null });
        return;
      }
      handlersRef.current.onSnip();
      if (wire) handlersRef.current.onCorrect?.(wire);
      const done = s.done + 1;
      if (done >= level.cuts) {
        handlersRef.current.onClear();
        setState({ ...s, cut, done, order: null, status: 'cleared' });
        return;
      }
      setState({ ...s, cut, done, order: nextOrder(level, s.wires, cut) });
    },
    [level],
  );

  return { state, remaining, cutWire, restart };
}
