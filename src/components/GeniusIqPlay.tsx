import { useEffect, useState } from 'react';
import { JUDGES, PRAISE_LABEL, TIME_LIMIT, formatIq, iqOf, type Verdict } from '../lib/geniusIq';
import { useCountUp } from '../hooks/useCountUp';
import { useGeniusIqSound } from '../hooks/useGeniusIqSound';
import { useGeniusIqTest } from '../hooks/useGeniusIqTest';

// テスト本番: 問題・制限時間・4 択と、回答ごとの審査員の反応。

type Props = { onFinish: (verdicts: Verdict[]) => void; onQuit: () => void };

/** 審査員の反応を 1 つずつ出す間隔（ミリ秒） */
const STEP_MS = 900;

export default function GeniusIqPlay({ onFinish, onQuit }: Props) {
  const sound = useGeniusIqSound();
  const test = useGeniusIqTest({ onTick: sound.tick, onFinish });
  const { round, verdict, phase } = test;

  // 反応を何段目まで出したか。ほめどころなしのときは 1 段目「……」、2 段目でハンコ
  const [step, setStep] = useState(0);
  const steps = verdict ? Math.max(verdict.praises.length, 2) : 0;

  useEffect(() => {
    if (!verdict) return;
    setStep(0);
    const timers: number[] = [];
    for (let i = 1; i <= steps; i++) {
      const delay = verdict.praises.length > 0 ? 350 + (i - 1) * STEP_MS : i === 1 ? 300 : 1400;
      timers.push(
        window.setTimeout(() => {
          setStep(i);
          if (verdict.praises.length > 0) {
            if (i <= verdict.praises.length) sound.praise(test.index + i);
          } else if (i === 2) sound.plain();
        }, delay),
      );
    }
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verdict]);

  const done = verdict !== null && step >= steps;
  const plain = verdict !== null && verdict.praises.length === 0;
  const stamped = plain && step >= 2;

  // IQ は、反応が出たぶんだけ動かす
  const before = iqOf(test.verdicts.slice(0, verdict ? -1 : undefined));
  const shown = !verdict || plain ? before : verdict.praises.slice(0, step).reduce((iq, p) => iq * p.mult, before);
  const rolling = useCountUp(shown);
  const lastPraise = verdict && !plain && step > 0 ? verdict.praises[Math.min(step, verdict.praises.length) - 1] : null;
  const speaking = lastPraise ? lastPraise.judge : plain && step > 0 ? verdict!.plainJudge : -1;

  const ratio = phase === 'answering' ? test.remaining / TIME_LIMIT : (verdict ? 1 - verdict.elapsed / TIME_LIMIT : 0);

  return (
    <div className="gq-play">
      <div className="gq-play-top">
        <button type="button" className="gq-back" onClick={onQuit}>
          ← やめる
        </button>
        <span className="gq-count">
          第 <strong>{test.index + 1}</strong> 問 / {test.total}
        </span>
        <span className="gq-iq" aria-live="polite">
          <small>IQ</small>
          <strong key={shown} className={verdict && step > 0 ? (plain ? 'is-down' : 'is-up') : undefined}>
            {formatIq(rolling)}
          </strong>
          {lastPraise && (
            <span key={`${test.index}-${step}`} className="gq-burst" aria-hidden="true">
              ×{lastPraise.mult}
            </span>
          )}
        </span>
      </div>

      <ul className="gq-judges" aria-hidden="true">
        {JUDGES.map((j, i) => (
          <li
            key={j.name}
            className={[
              speaking === i ? 'is-speaking' : '',
              verdict && !plain && step > 0 ? 'is-happy' : '',
              plain && step > 0 ? 'is-sweat' : '',
            ].join(' ')}
          >
            <span className="gq-judge-face">{j.face}</span>
            <span className="gq-judge-name">{j.name}</span>
          </li>
        ))}
      </ul>

      <section className="gq-question" key={test.index}>
        <div className="gq-timer" aria-hidden="true">
          <span style={{ transform: `scaleX(${ratio})` }} className={ratio < 0.375 ? 'is-urgent' : undefined} />
        </div>
        <p className="gq-q">{round.question.q}</p>
        {stamped && (
          <span className="gq-stamp" aria-label="凡">
            凡
          </span>
        )}
      </section>

      <div className="gq-choices">
        {round.choices.map((c, i) => {
          const cls = ['gq-choice'];
          if (verdict) {
            if (verdict.picked === i) cls.push('is-picked');
            if (c.correct) cls.push('is-correct');
          }
          return (
            <button
              key={`${test.index}-${i}`}
              type="button"
              className={cls.join(' ')}
              disabled={phase !== 'answering'}
              onClick={() => {
                sound.tap();
                test.answer(i);
              }}
            >
              {c.text}
            </button>
          );
        })}
      </div>

      <div className="gq-reactions" aria-live="assertive">
        {phase === 'answering' && <p className="gq-hint">審査員が、あなたの回答を待っている…</p>}
        {verdict && verdict.picked === null && step === 0 && <p className="gq-hint">時間切れ！</p>}
        {verdict &&
          !plain &&
          verdict.praises.slice(0, step).map((p, i) => (
            <div key={i} className={`gq-bubble is-${p.kind}`}>
              <span className="gq-bubble-face">{JUDGES[p.judge].face}</span>
              <p>
                <small>{PRAISE_LABEL[p.kind]}</small>
                {p.text}
              </p>
              <span className="gq-points">×{p.mult}</span>
            </div>
          ))}
        {plain && step >= 1 && (
          <div className="gq-bubble is-plain">
            <span className="gq-bubble-face">{JUDGES[verdict!.plainJudge].face}</span>
            <p>{stamped ? verdict!.plainLine : '……………'}</p>
            {stamped && <span className="gq-points">×1</span>}
          </div>
        )}
      </div>

      {done && (
        <button type="button" className="gq-button is-primary gq-next" onClick={test.next}>
          {test.index + 1 >= test.total ? '結果発表へ' : '次の問題へ'}
        </button>
      )}
    </div>
  );
}
