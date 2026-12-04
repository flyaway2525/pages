import { Link } from 'react-router-dom';
import '../styles/pages/home.css';

const links = [
  { to: '/word-game', label: 'Word Game', desc: 'しりとりスプラトゥーン' },
  { to: '/data-derby', label: 'データダービー', desc: 'バーチャートレースの着順を予想' },
  { to: '/art-crane-game', label: '絵画クレーンゲーム', desc: '記憶頼りに絵画でクレーンゲーム' },
  { to: '/quantum-gomoku', label: '量子五目並べ', desc: '観測するまで確定しない量子五目並べ' },
  { to: '/echo-dodge', label: '残像ドッジ', desc: '6秒前の自分が敵になるアクション' },
  { to: '/toro', label: 'とろ', desc: '「と」と「ろ」だけで世界をつくる' },
  { to: '/color-bomb', label: '色彩検定爆弾処理班💣', desc: '指示された色のコードを切って爆弾を解除' },
  { to: '/genius-iq', label: '全員天才IQテスト🧠', desc: '何でもほめられる世界で、凡人認定を目指す' },
  { to: '/gift-exchange', label: 'プレゼント交換くじ🎁', desc: 'クリスマス会の「誰が誰に渡すか」を演出つきで決める' },
  { to: '/about', label: 'About', desc: '自己紹介・プロフィール' },
  { to: '/works', label: 'Works', desc: '制作物・ポートフォリオ' },
  { to: '/blog', label: 'Blog', desc: '記事・ノート' },
  { to: '/contact', label: 'Contact', desc: 'お問い合わせ' },
];

export default function Home() {
  return (
    <main className="home">
      <div className="home-hero">
        <h1>GitHub Pages</h1>
        <p className="home-sub">React + Vite で構築した静的サイトです。</p>
      </div>
      <nav className="link-grid">
        {links.map(({ to, label, desc }) => (
          <Link key={to} to={to} className="link-card">
            <span className="link-card-label">{label}</span>
            <span className="link-card-desc">{desc}</span>
          </Link>
        ))}
      </nav>
    </main>
  );
}
