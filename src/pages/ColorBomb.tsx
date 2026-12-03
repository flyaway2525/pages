import { useCallback, useState } from 'react';
import HomeIconLink from '../components/HomeIconLink';
import ColorBombIntro from '../components/ColorBombIntro';
import ColorBombPlay from '../components/ColorBombPlay';
import {
  CLEARS_TO_UNLOCK,
  INTRO_KEY,
  LEVELS,
  isUnlocked,
  loadProgress,
  saveProgress,
  type Progress,
} from '../lib/colorBomb';
import '../styles/pages/color-bomb.css';

const introSeen = () => {
  try {
    return localStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false;
  }
};

export default function ColorBomb() {
  const [showIntro, setShowIntro] = useState(() => !introSeen());
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [levelId, setLevelId] = useState<number | null>(null);

  const finishIntro = () => {
    try {
      localStorage.setItem(INTRO_KEY, '1');
    } catch {
      /* 保存できなければ次回もう一度出るだけ */
    }
    setShowIntro(false);
  };

  const onCleared = useCallback(() => {
    if (levelId === null) return;
    setProgress((p) => {
      const next = { ...p, [levelId]: (p[levelId] ?? 0) + 1 };
      saveProgress(next);
      return next;
    });
  }, [levelId]);

  const level = LEVELS.find((l) => l.id === levelId);

  return (
    <main className="cb-page">
      {showIntro && <ColorBombIntro onDone={finishIntro} />}

      <header className="cb-header">
        <HomeIconLink label="ホームに戻る" />
        <h1>
          色彩検定爆弾処理班<span aria-hidden="true">💣</span>
        </h1>
      </header>

      {level ? (
        <ColorBombPlay
          key={level.id}
          level={level}
          clears={progress[level.id] ?? 0}
          onCleared={onCleared}
          onBack={() => setLevelId(null)}
          onNext={() => setLevelId(level.id + 1)}
        />
      ) : (
        <section className="cb-select">
          <p className="cb-select-lead">
            オペレーターの指示どおりの色のコードを切れ。同じレベルを {CLEARS_TO_UNLOCK} 回解除すると次のレベルへ。
          </p>
          <ol className="cb-level-list">
            {LEVELS.map((l) => {
              const open = isUnlocked(progress, l.id);
              const clears = progress[l.id] ?? 0;
              return (
                <li key={l.id}>
                  <button type="button" className="cb-level" disabled={!open} onClick={() => setLevelId(l.id)}>
                    <span className="cb-level-no">Lv.{l.id}</span>
                    <span className="cb-level-body">
                      <strong>{open ? l.title : '？？？'}</strong>
                      <small>{open ? l.description : `Lv.${l.id - 1} を ${CLEARS_TO_UNLOCK} 回クリアで解放`}</small>
                    </span>
                    <span className="cb-level-stars" aria-label={`クリア ${clears} 回`}>
                      {Array.from({ length: CLEARS_TO_UNLOCK }, (_, i) => (i < clears ? '★' : '☆')).join('')}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </main>
  );
}
