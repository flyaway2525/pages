import { useState } from 'react';
import HomeIconLink from '../components/HomeIconLink';
import GeniusIqPlay from '../components/GeniusIqPlay';
import GeniusIqResult from '../components/GeniusIqResult';
import { BONJIN_MAX, FAST_MS, QUESTION_COUNT, START_IQ, TIME_LIMIT, commaIq, formatIq, loadBest, rankOf, saveBest, iqOf, type Verdict } from '../lib/geniusIq';
import { useGeniusIqSound } from '../hooks/useGeniusIqSound';
import '../styles/pages/genius-iq.css';

type Screen = { kind: 'title' } | { kind: 'play'; run: number } | { kind: 'result'; verdicts: Verdict[]; best: number | null };

export default function GeniusIq() {
  const [screen, setScreen] = useState<Screen>({ kind: 'title' });
  const [best, setBest] = useState(loadBest);
  const [run, setRun] = useState(0);
  const sound = useGeniusIqSound();

  const start = () => {
    setRun((r) => r + 1);
    setScreen({ kind: 'play', run: run + 1 });
  };

  const finish = (verdicts: Verdict[]) => {
    const iq = iqOf(verdicts);
    sound.result(rankOf(iq).bonjin);
    setScreen({ kind: 'result', verdicts, best });
    if (best === null || iq < best) {
      saveBest(iq);
      setBest(iq);
    }
    window.scrollTo(0, 0);
  };

  return (
    <main className="gq-page">
      <header className="gq-header">
        <HomeIconLink label="ホームに戻る" />
        <h1>
          全員天才IQテスト<span aria-hidden="true">🧠</span>
        </h1>
      </header>

      {screen.kind === 'title' && (
        <section className="gq-title">
          <div className="gq-story">
            <p>ここは、天才しかいない世界。</p>
            <p>何をしても「天才だ！」とほめられる毎日に、あなたはすっかり疲れてしまった。</p>
            <p>
              たったひとつの願いを胸に、あなたは IQ テストの会場へ向かう――
              <br />
              <strong>「凡人だと、認めてほしい」</strong>
            </p>
          </div>

          <div className="gq-goal">
            <span className="gq-goal-arrow" aria-hidden="true">
              ↓
            </span>
            <p>
              目指せ <strong>IQ 最低記録</strong>
              <small>
                IQ {formatIq(BONJIN_MAX)} 以下で「凡人」認定。{START_IQ} なら完全なる凡人
              </small>
            </p>
          </div>

          <ul className="gq-rules">
            <li>
              4 択の問題が {QUESTION_COUNT} 問。制限時間は 1 問 {TIME_LIMIT / 1000} 秒。
            </li>
            <li>審査員は何でもほめる。正解はもちろん、まちがいの答えも、答える速さも。</li>
            <li>
              IQ {START_IQ} からスタート。ほめられるたびに <b className="is-up">IQ が何倍にもはね上がる</b>（正解 ×10、ほかは ×3）。
              ほめどころが 1 つもない「ふつうのまちがい」だけが <b className="is-down">IQ をそのまま（×1）</b>にしてくれる。
            </li>
            <li className="gq-rules-hint">ヒント: {FAST_MS / 1000} 秒より早く答えると「なんて早いんだ！」とほめられてしまう。</li>
          </ul>

          {best !== null && (
            <p className="gq-best">
              あなたの最低 IQ <strong>{commaIq(best)}</strong>（{rankOf(best).title}）
            </p>
          )}

          <button type="button" className="gq-button is-primary gq-start" onClick={start}>
            テストを受ける
          </button>
        </section>
      )}

      {screen.kind === 'play' && (
        <GeniusIqPlay key={screen.run} onFinish={finish} onQuit={() => setScreen({ kind: 'title' })} />
      )}

      {screen.kind === 'result' && (
        <GeniusIqResult
          verdicts={screen.verdicts}
          best={screen.best}
          onRetry={start}
          onTitle={() => setScreen({ kind: 'title' })}
        />
      )}
    </main>
  );
}
