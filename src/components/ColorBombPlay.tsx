import { useEffect, useRef } from 'react';
import { CLEARS_TO_UNLOCK, nextLevelOf, type Level, type Wire } from '../lib/colorBomb';
import { useColorBombRound } from '../hooks/useColorBombRound';
import { useColorBombSound } from '../hooks/useColorBombSound';
import ColorBombPanel from './ColorBombPanel';

// 爆弾 1 個ぶんの画面: タイマー、オペレーターの指示、配線、結果。

type Props = {
  level: Level;
  clears: number;
  /** 解除に成功したとき（クリア回数を数える） */
  onCleared: () => void;
  /** 正しく切った配線（図鑑に記録する） */
  onFound: (wire: Wire) => void;
  onBack: () => void;
  onNext: () => void;
};

const formatTime = (ms: number) => (ms / 1000).toFixed(2).padStart(5, '0');

export default function ColorBombPlay({ level, clears, onCleared, onFound, onBack, onNext }: Props) {
  const sound = useColorBombSound();
  const { state, remaining, cutWire, restart } = useColorBombRound(level, {
    onCorrect: onFound,
    onSnip: sound.snip,
    onClear: sound.clear,
    onBoom: sound.boom,
    onTick: sound.tick,
  });
  const counted = useRef(-1);

  // 解除に成功したら 1 回だけ数える
  useEffect(() => {
    if (state.status === 'cleared' && counted.current !== state.round) {
      counted.current = state.round;
      onCleared();
    }
  }, [state.status, state.round, onCleared]);

  const finished = state.status !== 'playing';
  const urgent = remaining <= 5000 && !finished;
  const next = nextLevelOf(level.id);
  const hasNext = !!next;
  const unlockedNext = clears >= CLEARS_TO_UNLOCK && hasNext;

  return (
    <div className={`cb-play is-${state.status}`}>
      {state.status === 'exploded' && <div className="cb-flash" aria-hidden="true" />}
      <div className="cb-play-top">
        <button type="button" className="cb-back" onClick={onBack}>
          ← レベル選択
        </button>
        <span className="cb-level-name">
          {level.title}
        </span>
      </div>

      <div className="cb-bomb">
        <div className={`cb-timer${urgent ? ' is-urgent' : ''}`} aria-label="残り時間">
          {formatTime(remaining)}
        </div>
        <div className="cb-progress" aria-label={`${state.done}/${level.cuts} 本`}>
          {Array.from({ length: level.cuts }, (_, i) => (
            <span key={i} className={i < state.done ? 'is-done' : undefined} />
          ))}
        </div>
        <ColorBombPanel
          key={state.round}
          wires={state.wires}
          cut={state.cut}
          reveal={finished}
          mistake={state.mistake?.id ?? null}
          answer={state.status === 'exploded' ? (state.answer?.id ?? null) : null}
          onCut={cutWire}
        />
      </div>

      <div className="cb-operator" aria-live="assertive">
        <span className="cb-operator-face" aria-hidden="true">
          🎧
        </span>
        <p key={`${state.round}-${state.done}-${state.status}`}>
          {state.status === 'playing' && state.order?.text}
          {state.status === 'cleared' && 'タイマー停止を確認。よくやった！'}
          {state.status === 'exploded' && !state.mistake && '時間切れだ…！'}
          {state.status === 'exploded' && state.mistake && 'そのコードじゃない…！'}
        </p>
      </div>

      {finished && (
        <div className="cb-result" role="dialog" aria-modal="true">
          {state.status === 'cleared' ? (
            <>
              <p className="cb-result-title is-clear">解除成功</p>
              <p className="cb-result-sub">残り {formatTime(remaining)} 秒</p>
              <p className="cb-result-count">
                このレベルのクリア {Math.min(clears, CLEARS_TO_UNLOCK)}/{CLEARS_TO_UNLOCK}
                {clears === CLEARS_TO_UNLOCK && hasNext && <strong> 次のレベルが解放！</strong>}
              </p>
            </>
          ) : (
            <>
              <p className="cb-result-title is-boom">💥 ドカーン</p>
              {state.mistake && (
                <p className="cb-result-sub">
                  切ったのは <Swatch hex={state.mistake.color.hex} /> {state.mistake.color.name}
                </p>
              )}
              {state.answer && (
                <p className="cb-result-sub">
                  正解は <Swatch hex={state.answer.color.hex} /> {state.answer.color.name}
                  {state.answer.color.yomi && `（${state.answer.color.yomi}）`} {state.answer.color.hex.toUpperCase()}
                </p>
              )}
            </>
          )}
          <div className="cb-result-actions">
            <button type="button" className="cb-button" onClick={restart}>
              {state.status === 'cleared' ? '次の爆弾へ' : 'もう一度'}
            </button>
            {unlockedNext && state.status === 'cleared' && (
              <button type="button" className="cb-button is-primary" onClick={onNext}>
                {next?.title} へ進む
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Swatch({ hex }: { hex: string }) {
  return <span className="cb-swatch" style={{ background: hex }} aria-hidden="true" />;
}
