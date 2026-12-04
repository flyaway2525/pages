import { useEffect, useRef, useState } from 'react';

/** 数字を目標値までぐるぐる回して近づける（倍々に増えるので、対数の上で補間する） */
export function useCountUp(target: number, duration = 650) {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);
  const valueRef = useRef(target);

  useEffect(() => {
    fromRef.current = valueRef.current;
    const from = Math.max(fromRef.current, 1);
    const start = performance.now();
    let raf = 0;
    const loop = () => {
      const t = Math.min(1, (performance.now() - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      const v = t >= 1 ? target : Math.exp(Math.log(from) + (Math.log(Math.max(target, 1)) - Math.log(from)) * eased);
      valueRef.current = v;
      setValue(v);
      if (t < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}
