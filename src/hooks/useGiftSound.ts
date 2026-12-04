import { useCallback, useEffect, useRef } from 'react';

// 効果音はすべてその場で合成する（音源ファイルなし）。鈴っぽい音が中心。
type Tone = { freq: number; at: number; dur: number; type?: OscillatorType; gain?: number; slideTo?: number };

export type GiftSound = ReturnType<typeof useGiftSound>;

export function useGiftSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const rollRef = useRef<{ src: AudioBufferSourceNode; gain: GainNode } | null>(null);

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
        osc.type = t.type ?? 'sine';
        osc.frequency.setValueAtTime(t.freq, now + t.at);
        if (t.slideTo) osc.frequency.exponentialRampToValueAtTime(t.slideTo, now + t.at + t.dur);
        g.gain.setValueAtTime(0.0001, now + t.at);
        g.gain.exponentialRampToValueAtTime(t.gain ?? 0.08, now + t.at + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, now + t.at + t.dur);
        osc.connect(g).connect(ac.destination);
        osc.start(now + t.at);
        osc.stop(now + t.at + t.dur + 0.02);
      }
    },
    [ctx],
  );

  const noiseBuffer = useCallback((ac: AudioContext, dur: number) => {
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }, []);

  /** 鈴（倍音を重ねた短い金属音） */
  const bell = useCallback(
    (freq: number, at = 0, gain = 0.06) =>
      tones([
        { freq, at, dur: 0.6, gain },
        { freq: freq * 2.76, at, dur: 0.25, gain: gain * 0.4 },
        { freq: freq * 5.4, at, dur: 0.12, gain: gain * 0.2 },
      ]),
    [tones],
  );

  const stopRoll = useCallback(() => {
    const r = rollRef.current;
    if (!r) return;
    const ac = ctx();
    r.gain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05);
    r.src.stop(ac.currentTime + 0.3);
    rollRef.current = null;
  }, [ctx]);

  return {
    bell,
    /** ルーレットなどの「カチッ」 */
    tick: useCallback(() => tones([{ freq: 1900, at: 0, dur: 0.03, type: 'square', gain: 0.03 }]), [tones]),
    /** 小さな「ぽん」 */
    pop: useCallback(() => tones([{ freq: 520, at: 0, dur: 0.12, gain: 0.12, slideTo: 1200 }]), [tones]),
    /** 「ひゅー」 */
    whoosh: useCallback(
      (dur = 0.6) => {
        const ac = ctx();
        const src = ac.createBufferSource();
        src.buffer = noiseBuffer(ac, dur);
        const filter = ac.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 2;
        filter.frequency.setValueAtTime(400, ac.currentTime);
        filter.frequency.exponentialRampToValueAtTime(3000, ac.currentTime + dur);
        const g = ac.createGain();
        g.gain.setValueAtTime(0.25, ac.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
        src.connect(filter).connect(g).connect(ac.destination);
        src.start();
      },
      [ctx, noiseBuffer],
    ),
    /** ドラムロール（stopRoll で止める） */
    roll: useCallback(() => {
      stopRoll();
      const ac = ctx();
      const src = ac.createBufferSource();
      const buf = noiseBuffer(ac, 1);
      // 細かく区切って「ドロロロ」にする
      const data = buf.getChannelData(0);
      const step = Math.floor(ac.sampleRate / 28);
      for (let i = 0; i < data.length; i++) data[i] *= 1 - (i % step) / step;
      src.buffer = buf;
      src.loop = true;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 700;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.05, ac.currentTime);
      g.gain.linearRampToValueAtTime(0.35, ac.currentTime + 2.5);
      src.connect(filter).connect(g).connect(ac.destination);
      src.start();
      rollRef.current = { src, gain: g };
    }, [ctx, noiseBuffer, stopRoll]),
    stopRoll,
    /** 発表の「ジャーン」＋鈴 */
    fanfare: useCallback(() => {
      stopRoll();
      const ac = ctx();
      const src = ac.createBufferSource();
      src.buffer = noiseBuffer(ac, 0.5);
      const g = ac.createGain();
      g.gain.setValueAtTime(0.3, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.5);
      const filter = ac.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 3000;
      src.connect(filter).connect(g).connect(ac.destination);
      src.start();
      tones([
        { freq: 523, at: 0, dur: 0.9, type: 'triangle', gain: 0.07 },
        { freq: 659, at: 0, dur: 0.9, type: 'triangle', gain: 0.07 },
        { freq: 784, at: 0, dur: 0.9, type: 'triangle', gain: 0.07 },
      ]);
      [1047, 1319, 1568, 2093].forEach((f, i) => bell(f, 0.12 + i * 0.09, 0.05));
    }, [bell, ctx, noiseBuffer, stopRoll, tones]),
  };
}
