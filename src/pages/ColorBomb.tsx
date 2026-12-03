import { useCallback, useState } from 'react';
import HomeIconLink from '../components/HomeIconLink';
import ColorBombDex from '../components/ColorBombDex';
import ColorBombIntro from '../components/ColorBombIntro';
import ColorBombPlay from '../components/ColorBombPlay';
import {
  CLEARS_TO_UNLOCK,
  GENRES,
  INTRO_KEY,
  LEVELS,
  WAIRO_TOTAL,
  dexKey,
  genreOf,
  isUnlocked,
  loadDex,
  loadProgress,
  nextLevelOf,
  saveDex,
  saveProgress,
  type Progress,
  type Wire,
} from '../lib/colorBomb';
import '../styles/pages/color-bomb.css';

const GENRE_KEY = 'color-bomb-genre';

const read = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* 保存できなくても遊べる */
  }
};

export default function ColorBomb() {
  const [showIntro, setShowIntro] = useState(() => read(INTRO_KEY) !== '1');
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [dex, setDex] = useState<Set<string>>(loadDex);
  const [showDex, setShowDex] = useState(false);
  const [genreId, setGenreId] = useState(() => read(GENRE_KEY) ?? GENRES[0].id);
  const [levelId, setLevelId] = useState<number | null>(null);

  const finishIntro = () => {
    write(INTRO_KEY, '1');
    setShowIntro(false);
  };

  const chooseGenre = (id: string) => {
    setGenreId(id);
    write(GENRE_KEY, id);
  };

  const onCleared = useCallback(() => {
    if (levelId === null) return;
    setProgress((p) => {
      const next = { ...p, [levelId]: (p[levelId] ?? 0) + 1 };
      saveProgress(next);
      return next;
    });
  }, [levelId]);

  // 正しく切った和色を図鑑に記録
  const onFound = useCallback((wire: Wire) => {
    if (!wire.color.yomi) return;
    const key = dexKey(wire.color);
    setDex((d) => {
      if (d.has(key)) return d;
      const next = new Set(d).add(key);
      saveDex(next);
      return next;
    });
  }, []);

  const level = LEVELS.find((l) => l.id === levelId);
  const genre = GENRES.find((g) => g.id === genreId) ?? GENRES[0];

  return (
    <main className="cb-page">
      {showIntro && <ColorBombIntro onDone={finishIntro} />}
      {showDex && <ColorBombDex dex={dex} onClose={() => setShowDex(false)} />}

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
          onFound={onFound}
          onBack={() => {
            chooseGenre(genreOf(level.id).id);
            setLevelId(null);
          }}
          onNext={() => setLevelId(nextLevelOf(level.id)?.id ?? null)}
        />
      ) : (
        <section className="cb-select">
          <p className="cb-select-lead">
            オペレーターの指示どおりの色のコードを切れ。同じレベルを {CLEARS_TO_UNLOCK} 回解除すると次のレベルへ。
          </p>

          <div className="cb-genres" role="tablist" aria-label="ジャンル">
            {GENRES.map((g) => (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={g.id === genre.id}
                className={`cb-genre${g.id === genre.id ? ' is-active' : ''}`}
                onClick={() => chooseGenre(g.id)}
              >
                <strong>{g.title}</strong>
                <small>{g.description}</small>
              </button>
            ))}
          </div>

          {genre.id === 'wairo' && (
            <button type="button" className="cb-dex-open" onClick={() => setShowDex(true)}>
              📖 和色図鑑 <strong>{dex.size}</strong> / {WAIRO_TOTAL}
            </button>
          )}

          <ol className="cb-level-list">
            {genre.levels.map((l, i) => {
              const open = isUnlocked(progress, l.id);
              const clears = progress[l.id] ?? 0;
              return (
                <li key={l.id}>
                  <button type="button" className="cb-level" disabled={!open} onClick={() => setLevelId(l.id)}>
                    <span className="cb-level-no">Lv.{i + 1}</span>
                    <span className="cb-level-body">
                      <strong>{open ? l.title : '？？？'}</strong>
                      <small>{open ? l.description : `Lv.${i} を ${CLEARS_TO_UNLOCK} 回クリアで解放`}</small>
                    </span>
                    <span className="cb-level-stars" aria-label={`クリア ${clears} 回`}>
                      {Array.from({ length: CLEARS_TO_UNLOCK }, (_, k) => (k < clears ? '★' : '☆')).join('')}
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
