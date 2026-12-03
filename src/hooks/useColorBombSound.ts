import { useCallback, useEffect, useRef } from 'react';

// 効果音はすべてその場で合成する（音源ファイルなし）。
type Tone = { freq: number; at: number; dur: number; type?: OscillatorType; gain?: number; slideTo?: number };

export function useColorBombSound() {
  const ctxRef = useRef<AudioContext | null>(null);

  const ctx = useCallback(() => {
    if (!ctxRef.current) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctxRef.current = new Ctor();
    }
    if (ctxRef.current.state === 'suspended') void ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  useEffect(() => () => void ctxRef.current?.close(), []);

  const tones = useCallback(
    (list: Tone[]) => {
      const ac = ctx();
      const now = ac.currentTime;
      for (const t of list) {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = t.type ?? 'square';
        osc.frequency.setValueAtTime(t.freq, now + t.at);
        if (t.slideTo) osc.frequency.exponentialRampToValueAtTime(t.slideTo, now + t.at + t.dur);
        g.gain.setValueAtTime(t.gain ?? 0.08, now + t.at);
        g.gain.exponentialRampToValueAtTime(0.0001, now + t.at + t.dur);
        osc.connect(g).connect(ac.destination);
        osc.start(now + t.at);
        osc.stop(now + t.at + t.dur + 0.02);
      }
    },
    [ctx],
  );

  const noise = useCallback(
    (dur: number, gain: number) => {
      const ac = ctx();
      const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
      const src = ac.createBufferSource();
      const g = ac.createGain();
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      g.gain.value = gain;
      src.buffer = buf;
      src.connect(filter).connect(g).connect(ac.destination);
      src.start();
    },
    [ctx],
  );

  return {
    /** 残り時間の「ピッ」 */
    tick: useCallback((urgent: boolean) => tones([{ freq: urgent ? 1760 : 1320, at: 0, dur: 0.06, gain: 0.05 }]), [tones]),
    /** 配線を切った「パチン」 */
    snip: useCallback(() => {
      noise(0.08, 0.5);
      tones([{ freq: 2400, at: 0, dur: 0.05, type: 'triangle', gain: 0.06 }]);
    }, [noise, tones]),
    /** 解除成功 */
    clear: useCallback(
      () =>
        tones([
          { freq: 784, at: 0, dur: 0.12, type: 'triangle', gain: 0.1 },
          { freq: 988, at: 0.12, dur: 0.12, type: 'triangle', gain: 0.1 },
          { freq: 1319, at: 0.24, dur: 0.35, type: 'triangle', gain: 0.1 },
        ]),
      [tones],
    ),
    /** 爆発 */
    boom: useCallback(() => {
      noise(1.4, 1.2);
      tones([{ freq: 120, at: 0, dur: 0.9, type: 'sawtooth', gain: 0.15, slideTo: 30 }]);
    }, [noise, tones]),
  };
}
