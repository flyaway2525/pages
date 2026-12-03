import { useState } from 'react';
import { WAIRO_BY_HUE as WAIRO, WAIRO_TOTAL, dexKey } from '../lib/colorBomb';

// 和色図鑑: 正しく切った和色が埋まっていく。未発見の色は色だけ見えて名前は「？？？」。

type Props = { dex: Set<string>; onClose: () => void };

export default function ColorBombDex({ dex, onClose }: Props) {
  const [onlyFound, setOnlyFound] = useState(false);
  const found = WAIRO.filter((c) => dex.has(dexKey(c))).length;
  const list = onlyFound ? WAIRO.filter((c) => dex.has(dexKey(c))) : WAIRO;

  return (
    <div className="cb-dex" role="dialog" aria-modal="true" aria-label="和色図鑑">
      <div className="cb-dex-head">
        <strong>和色図鑑</strong>
        <span>
          {found} / {WAIRO_TOTAL}
        </span>
        <label className="cb-dex-filter">
          <input type="checkbox" checked={onlyFound} onChange={(e) => setOnlyFound(e.target.checked)} />
          見つけた色だけ
        </label>
        <button type="button" className="cb-dex-close" onClick={onClose}>
          閉じる
        </button>
      </div>
      <ul className="cb-dex-grid">
        {list.map((c) => {
          const known = dex.has(dexKey(c));
          return (
            <li key={dexKey(c)} className={known ? 'is-known' : undefined}>
              <span className="cb-dex-swatch" style={{ background: c.hex }} />
              {known ? (
                <span className="cb-dex-name">
                  {c.name}
                  <small>{c.yomi}</small>
                  <small>{c.hex.toUpperCase()}</small>
                </span>
              ) : (
                <span className="cb-dex-name is-unknown">？？？</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
