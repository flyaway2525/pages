import { useState } from 'react';
import { EFFECTS, RANDOM_EFFECT } from './giftEffects';
import { MAX_MEMBERS, MIN_MEMBERS } from '../lib/giftExchange';

// メンバー登録と演出の選択。

type Props = {
  members: string[];
  effect: string;
  onChange: (members: string[]) => void;
  onEffect: (id: string) => void;
  onStart: () => void;
};

export default function GiftExchangeSetup({ members, effect, onChange, onEffect, onStart }: Props) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const add = () => {
    // 「たろう、はなこ、じろう」のように、まとめて入れてもよい（名前の中の空白はそのまま）
    const names = text
      .split(/[,、，\n\t]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) return;
    const next = [...members];
    const dup: string[] = [];
    for (const name of names) {
      if (next.includes(name)) dup.push(name);
      else if (next.length < MAX_MEMBERS) next.push(name);
    }
    onChange(next);
    setText('');
    setError(dup.length > 0 ? `「${dup.join('」「')}」はもう登録されています` : next.length >= MAX_MEMBERS ? `${MAX_MEMBERS} 人までです` : '');
  };

  const short = MIN_MEMBERS - members.length;

  return (
    <section className="gx-setup">
      <p className="gx-lead">参加するメンバーを登録して、誰が誰にプレゼントを渡すかを 1 人ずつ発表しよう。自分のプレゼントが自分に戻ることはありません。</p>

      <form
        className="gx-add"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="名前（「、」区切りでまとめて追加できます）"
          aria-label="メンバーの名前"
          enterKeyHint="done"
        />
        <button type="submit" className="gx-button">
          追加
        </button>
      </form>
      {error && <p className="gx-error">{error}</p>}

      <div className="gx-members-head">
        <strong>メンバー {members.length} 人</strong>
        {members.length > 0 && (
          <button
            type="button"
            className="gx-link"
            onClick={() => {
              if (window.confirm('メンバーを全員消しますか？')) onChange([]);
            }}
          >
            全員消す
          </button>
        )}
      </div>
      <ul className="gx-members">
        {members.map((m) => (
          <li key={m}>
            <span>{m}</span>
            <button type="button" aria-label={`${m} を消す`} onClick={() => onChange(members.filter((x) => x !== m))}>
              ×
            </button>
          </li>
        ))}
        {members.length === 0 && <li className="gx-members-empty">まだ誰もいません</li>}
      </ul>

      <label className="gx-effect-select">
        <span>演出</span>
        <select value={effect} onChange={(e) => onEffect(e.target.value)}>
          <option value={RANDOM_EFFECT}>🎲 おまかせ（毎回ちがう演出）</option>
          {EFFECTS.map((e) => (
            <option key={e.id} value={e.id}>
              {e.emoji} {e.name}
            </option>
          ))}
        </select>
      </label>

      <button type="button" className="gx-button is-primary gx-start" disabled={short > 0} onClick={onStart}>
        {short > 0 ? `あと ${short} 人で始められます` : '🎄 抽選をはじめる'}
      </button>
    </section>
  );
}
