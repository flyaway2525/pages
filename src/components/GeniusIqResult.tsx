import { BONJIN_MAX, PRAISE_LABEL, commaIq, formatIq, iqOf, rankOf, type Verdict } from '../lib/geniusIq';
import { useCountUp } from '../hooks/useCountUp';

// 結果発表: 最終 IQ、ランク（凡人認定証 or 天才認定証）、1 問ごとのふりかえり。

type Props = {
  verdicts: Verdict[];
  /** これまでの最低 IQ（今回を含まない） */
  best: number | null;
  onRetry: () => void;
  onTitle: () => void;
};

const SHARE_URL = 'https://flyaway2525.github.io/pages/genius-iq';

export default function GeniusIqResult({ verdicts, best, onRetry, onTitle }: Props) {
  const iq = iqOf(verdicts);
  const rolling = useCountUp(iq, 1600);
  const rank = rankOf(iq);
  const plains = verdicts.filter((v) => v.praises.length === 0).length;
  const isRecord = best === null || iq < best;
  const shareText = `天才しかいない世界のIQテストで「${rank.title}」認定されました。IQ ${commaIq(iq)}（ふつうと言われた回数 ${plains}/${verdicts.length}）`;

  return (
    <section className="gq-result">
      <div className={`gq-cert${rank.bonjin ? ' is-bonjin' : ' is-genius'}`}>
        <p className="gq-cert-head">{rank.bonjin ? '凡 人 認 定 証' : '天 才 認 定 証'}</p>
        <p className="gq-cert-iq">
          <small>IQ</small>
          <strong className={commaIq(iq).length > 11 ? 'is-huge' : commaIq(iq).length > 7 ? 'is-big' : undefined}>{commaIq(rolling)}</strong>
          {iq >= 1e4 && <span className="gq-cert-ja">（{formatIq(iq)}）</span>}
        </p>
        <p className="gq-cert-title">{rank.title}</p>
        <p className="gq-cert-comment">{rank.comment}</p>
        <p className="gq-cert-meta">
          ふつうと言われた回数 {plains} / {verdicts.length}
          <br />
          {isRecord ? (
            <strong className="gq-record">最低記録を更新！</strong>
          ) : (
            <>これまでの最低 IQ {commaIq(best!)}</>
          )}
        </p>
        {rank.bonjin && (
          <span className="gq-cert-seal" aria-hidden="true">
            凡
          </span>
        )}
      </div>

      <p className="gq-result-goal">
        {rank.bonjin ? '晴れて凡人に一歩近づいた。' : `IQ ${formatIq(BONJIN_MAX)} 以下で「凡人」と認めてもらえる。`}
        ほめどころのない答えを探せ。
      </p>

      <ol className="gq-review">
        {verdicts.map((v, i) => {
          const picked = v.picked === null ? null : v.round.choices[v.picked];
          const answer = v.round.question.answer;
          return (
            <li key={i} className={v.praises.length === 0 ? 'is-plain' : undefined}>
              <p className="gq-review-q">
                {i + 1}. {v.round.question.q}
              </p>
              <p className="gq-review-a">
                {picked ? `「${picked.text}」` : '無回答'}
                <span className="gq-review-time">{(v.elapsed / 1000).toFixed(1)} 秒</span>
                {picked && !picked.correct && <span className="gq-review-correct">正解: {answer}</span>}
              </p>
              <p className="gq-review-tags">
                {v.praises.length === 0 ? (
                  <span className="gq-tag is-plain">凡 ×1</span>
                ) : (
                  v.praises.map((p, k) => (
                    <span key={k} className={`gq-tag is-${p.kind}`}>
                      {PRAISE_LABEL[p.kind]} ×{p.mult}
                    </span>
                  ))
                )}
              </p>
            </li>
          );
        })}
      </ol>

      <div className="gq-result-actions">
        <button type="button" className="gq-button is-primary" onClick={onRetry}>
          もう一度受ける
        </button>
        <a
          className="gq-button"
          href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(SHARE_URL)}`}
          target="_blank"
          rel="noreferrer"
        >
          結果をポスト
        </a>
        <button type="button" className="gq-button" onClick={onTitle}>
          タイトルへ
        </button>
      </div>
    </section>
  );
}
