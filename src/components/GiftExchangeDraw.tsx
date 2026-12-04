import { useMemo, useState } from 'react';
import { EFFECTS, RANDOM_EFFECT, chooseEffect, type Effect } from './giftEffects';
import { remainingReceivers, type Plan } from '../lib/giftExchange';
import { useGiftSound } from '../hooks/useGiftSound';

// 抽選の本番: 1 人ずつ演出つきで発表する。

type Props = {
  members: string[];
  plan: Plan;
  revealed: number;
  effectId: string;
  onEffect: (id: string) => void;
  onReveal: () => void;
  onRedo: () => void;
  onEdit: () => void;
};

export default function GiftExchangeDraw({ members, plan, revealed, effectId, onEffect, onReveal, onRedo, onEdit }: Props) {
  const sound = useGiftSound();
  const [playing, setPlaying] = useState<Effect | null>(null);
  const [lastEffect, setLastEffect] = useState<string>();
  const [drumming, setDrumming] = useState(false);
  const [card, setCard] = useState<number | null>(null);

  const n = members.length;
  const giver = plan.order[revealed];
  const name = (i: number) => members[i];
  const candidates = useMemo(
    () => (revealed < n ? remainingReceivers(plan, revealed).filter((r) => r !== giver).map(name) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [plan, revealed, giver, members],
  );
  const isLast = revealed === n - 1;
  const finished = revealed >= n;

  const reveal = () => {
    sound.fanfare();
    setCard(revealed);
    onReveal();
  };

  const startDraw = () => {
    if (isLast) {
      // 最後の 1 組は決まっているので、ドラムロールだけで発表
      setDrumming(true);
      sound.roll();
      window.setTimeout(() => {
        setDrumming(false);
        reveal();
      }, 1800);
      return;
    }
    const effect = chooseEffect(effectId, lastEffect);
    setLastEffect(effect.id);
    setPlaying(effect);
  };

  const Current = playing?.Component;

  return (
    <section className="gx-draw">
      {!finished && (
        <div className="gx-turn">
          <p className="gx-turn-count">
            {revealed + 1} / {n} 組目
            {revealed === n - 2 && <strong className="gx-turn-badge">残り 2 組！</strong>}
          </p>
          <p className="gx-turn-giver">
            <span className="gx-turn-name">{name(giver)}</span> さんのプレゼントは…
          </p>
          {!isLast && (
            <>
              <p className="gx-turn-sub">まだもらっていない人</p>
              <ul className="gx-chips">
                {candidates.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </>
          )}
          {!isLast && (
            <label className="gx-effect-select is-small">
              <span>演出</span>
              <select value={effectId} onChange={(e) => onEffect(e.target.value)}>
                <option value={RANDOM_EFFECT}>🎲 おまかせ</option>
                {EFFECTS.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.emoji} {e.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button type="button" className="gx-button is-primary gx-go" onClick={startDraw} disabled={drumming || card !== null}>
            {drumming ? 'ドロロロロ…' : isLast ? '🎁 最後の 1 組を発表' : '🎄 抽選スタート'}
          </button>
        </div>
      )}

      {finished && card === null && (
        <div className="gx-done">
          <p className="gx-done-title">🎉 全員決まりました！</p>
          <div className="gx-result-actions">
            <button type="button" className="gx-button" onClick={onRedo}>
              最初からやり直す
            </button>
            <button type="button" className="gx-button" onClick={onEdit}>
              メンバーを変える
            </button>
          </div>
        </div>
      )}

      {revealed > 0 && (
        <ol className="gx-history">
          {plan.order.slice(0, revealed).map((g, i) => (
            <li key={g} className={i === revealed - 1 ? 'is-new' : undefined}>
              <span>{name(g)}</span>
              <span className="gx-arrow" aria-label="から">
                🎁→
              </span>
              <span>{name(plan.to[g])}</span>
            </li>
          ))}
        </ol>
      )}

      {playing && Current && (
        <div className="gx-stage" role="dialog" aria-modal="true" aria-label={playing.name}>
          <p className="gx-stage-title">
            {playing.emoji} {playing.name}
          </p>
          <p className="gx-stage-giver">{name(giver)} さんのプレゼントは…</p>
          <Current
            giver={name(giver)}
            receiver={name(plan.to[giver])}
            candidates={candidates}
            sound={sound}
            onDone={() => {
              setPlaying(null);
              reveal();
            }}
          />
        </div>
      )}

      {card !== null && (
        <div className="gx-card-wrap" role="dialog" aria-modal="true">
          <Confetti />
          <div className="gx-card">
            <p className="gx-card-from">{name(plan.order[card])} さんのプレゼントは</p>
            <p className="gx-card-to">
              <strong>{name(plan.to[plan.order[card]])}</strong> さんへ！
            </p>
            <button type="button" className="gx-button is-primary" onClick={() => setCard(null)}>
              {card + 1 >= n ? '結果を見る' : '次の人へ'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

const CONFETTI_COLORS = ['#c0392b', '#1e7a46', '#ffd84d', '#fff', '#ff8fa3', '#7fd1ff'];

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        dur: 1.8 + Math.random() * 1.4,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rot: Math.random() * 360,
      })),
    [],
  );
  return (
    <div className="gx-confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: `${p.left}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
            transform: `rotate(${p.rot}deg)`,
          }}
        />
      ))}
    </div>
  );
}
