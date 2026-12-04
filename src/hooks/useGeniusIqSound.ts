import { useCallback, useEffect, useRef } from 'react';

// 効果音はすべてその場で合成する（音源ファイルなし）。
type Tone = { freq: number; at: number; dur: number; type?: OscillatorType; gain?: number; slideTo?: number };

export function useGeniusIqSound() {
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
        osc.type = t.type ?? 'triangle';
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
    (dur: number, gain: number, freq: number) => {
      const ac = ctx();
      const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
      const src = ac.createBufferSource();
      const g = ac.createGain();
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = freq;
      g.gain.value = gain;
      src.buffer = buf;
      src.connect(filter).connect(g).connect(ac.destination);
      src.start();
    },
    [ctx],
  );

  return {
    /** 選択肢を押した */
    tap: useCallback(() => tones([{ freq: 660, at: 0, dur: 0.07, type: 'square', gain: 0.04 }]), [tones]),
    /** 残り時間の「ピッ」 */
    tick: useCallback(() => tones([{ freq: 1500, at: 0, dur: 0.05, type: 'square', gain: 0.035 }]), [tones]),
    /** ほめられた（step が進むほど音が高くなる） */
    praise: useCallback(
      (step: number) => {
        const base = 660 * 2 ** (step / 6);
        tones([
          { freq: base, at: 0, dur: 0.1, gain: 0.09 },
          { freq: base * 1.26, at: 0.07, dur: 0.1, gain: 0.09 },
          { freq: base * 1.5, at: 0.14, dur: 0.12, gain: 0.09 },
          { freq: base * 2, at: 0.21, dur: 0.3, gain: 0.08, type: 'sine' },
        ]);
      },
      [tones],
    ),
    /** 「凡」のハンコ */
    plain: useCallback(() => {
      noise(0.12, 0.8, 500);
      tones([
        { freq: 196, at: 0.02, dur: 0.18, type: 'sine', gain: 0.18 },
        { freq: 330, at: 0.35, dur: 0.18, gain: 0.06 },
        { freq: 294, at: 0.55, dur: 0.3, gain: 0.06 },
      ]);
    }, [noise, tones]),
    /** 結果発表 */
    result: useCallback(
      (bonjin: boolean) => {
        if (bonjin) {
          tones([
            { freq: 523, at: 0, dur: 0.18, gain: 0.08 },
            { freq: 659, at: 0.18, dur: 0.18, gain: 0.08 },
            { freq: 784, at: 0.36, dur: 0.18, gain: 0.08 },
            { freq: 1047, at: 0.54, dur: 0.6, gain: 0.08, type: 'sine' },
          ]);
        } else {
          noise(1.6, 0.35, 2500); // 拍手のつもり
          tones([
            { freq: 392, at: 0, dur: 0.25, gain: 0.07 },
            { freq: 392, at: 0.3, dur: 0.6, gain: 0.07, slideTo: 196 },
          ]);
        }
      },
      [noise, tones],
    ),
  };
}
