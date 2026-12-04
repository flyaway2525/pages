import { useEffect, useState } from 'react';
import HomeIconLink from '../components/HomeIconLink';
import GiftExchangeDraw from '../components/GiftExchangeDraw';
import GiftExchangeSetup from '../components/GiftExchangeSetup';
import { loadSession, makePlan, saveSession, type Session } from '../lib/giftExchange';
import '../styles/pages/gift-exchange.css';

export default function GiftExchange() {
  const [session, setSession] = useState<Session>(loadSession);

  // 途中で画面を閉じても続きから再開できるように保存
  useEffect(() => saveSession(session), [session]);

  const update = (patch: Partial<Session>) => setSession((s) => ({ ...s, ...patch }));
  const start = () => update({ plan: makePlan(session.members.length), revealed: 0 });

  return (
    <main className="gx-page">
      <div className="gx-snow" aria-hidden="true" />
      <header className="gx-header">
        <HomeIconLink label="ホームに戻る" />
        <h1>
          プレゼント交換くじ<span aria-hidden="true">🎁</span>
        </h1>
      </header>

      {session.plan && session.plan.order.length === session.members.length ? (
        <GiftExchangeDraw
          key={session.plan.order.join(',')}
          members={session.members}
          plan={session.plan}
          revealed={session.revealed}
          effectId={session.effect}
          onEffect={(effect) => update({ effect })}
          onReveal={() => setSession((s) => ({ ...s, revealed: s.revealed + 1 }))}
          onRedo={() => {
            if (window.confirm('組み合わせを最初から決め直しますか？')) start();
          }}
          onEdit={() => update({ plan: null, revealed: 0 })}
        />
      ) : (
        <GiftExchangeSetup
          members={session.members}
          effect={session.effect}
          onChange={(members) => update({ members })}
          onEffect={(effect) => update({ effect })}
          onStart={start}
        />
      )}

      {session.plan && session.revealed < session.members.length && (
        <button
          type="button"
          className="gx-link gx-abort"
          onClick={() => {
            if (window.confirm('抽選を中止してメンバー登録に戻りますか？（ここまでの結果は消えます）')) update({ plan: null, revealed: 0 });
          }}
        >
          抽選を中止する
        </button>
      )}
    </main>
  );
}
