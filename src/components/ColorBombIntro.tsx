import { useEffect, useState } from 'react';

// 最初の 1 回だけ見られるイントロ。1 行ずつ文字送りし、タップで次へ。

const LINES = [
  '世は世紀末。',
  '爆弾魔マーボーによって生み出された数々の爆弾が、世界各国に散りばめられている。',
  'マーボーの爆弾は、すべて「色」で配線が組まれている。',
  '色を見誤れば――ドカン。',
  'そこで結成されたのが、色のプロフェッショナル集団。',
  'その名も「色彩検定爆弾処理班💣」',
  'オペレーターの指示に従って、配線を切ろう。',
];

const CHAR_MS = 55;

export default function ColorBombIntro({ onDone }: { onDone: () => void }) {
  const [line, setLine] = useState(0);
  const [shown, setShown] = useState(0);
  const text = LINES[line];
  const typing = shown < Array.from(text).length;

  useEffect(() => {
    if (!typing) return;
    const id = window.setTimeout(() => setShown((n) => n + 1), CHAR_MS);
    return () => window.clearTimeout(id);
  }, [typing, shown]);

  const advance = () => {
    if (typing) {
      setShown(Array.from(text).length); // 途中なら全文を出す
      return;
    }
    if (line + 1 >= LINES.length) {
      onDone();
      return;
    }
    setLine(line + 1);
    setShown(0);
  };

  return (
    <div className="cb-intro" onClick={advance} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && advance()}>
      <p className="cb-intro-note">※ このイントロは一度しか見られません</p>
      <div className="cb-intro-past">
        {LINES.slice(0, line).map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
      <p className="cb-intro-line">
        {Array.from(text).slice(0, shown).join('')}
        <span className="cb-intro-caret" aria-hidden="true">
          {typing ? '▌' : '▼'}
        </span>
      </p>
      <button
        type="button"
        className="cb-intro-skip"
        onClick={(e) => {
          e.stopPropagation();
          onDone();
        }}
      >
        スキップ
      </button>
    </div>
  );
}
