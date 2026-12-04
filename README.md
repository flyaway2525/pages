# pages

React + Vite で構築した、GitHub Pages 公開用の静的サイトです。

このプロジェクトは「グローバル Node.js に依存しない」運用を前提にしており、`setup.bat` を使ってプロジェクト内にローカル Node.js を準備して開発・ビルドを行います。

## このプロジェクトの用途

- GitHub Pages で公開するフロントエンドサイトを作る
- React + TypeScript + Vite で高速に開発する
- 開発環境の差異を減らす（ローカル Node.js をプロジェクト内に固定）

## クイックスタート

プロジェクトルートで以下を実行します。

```bat
setup.bat
```

セットアップ後、開発サーバーを起動します。

```bat
setup.bat dev
```

アクセス先:

- 開発: http://localhost:5173/pages/

## 主要コマンド

```bat
setup.bat            # 初期セットアップ（Node.js ローカル導入 + npm install）
setup.bat install    # 上と同じ
setup.bat dev        # 開発サーバー起動
setup.bat build      # 本番ビルド（dist/ を生成）
setup.bat preview    # 本番ビルド結果をローカルサーバーで確認
setup.bat npm <args> # ローカル Node.js 上で npm コマンド実行
```

補足:

- `setup.bat preview` は `dist/` が必要です
- `dist/` がない場合は先に `setup.bat build` を実行してください

## VS Code タスクでの開発方法

`.vscode/tasks.json` にタスク定義済みです。コマンドパレットから `Tasks: Run Task` を開いて実行できます。

- `Setup Local Environment`: 初期セットアップ
- `Start Development Server`: 開発サーバー起動
- `Build for Production`: 本番ビルド
- `Preview Production Build`: 本番ビルドを起動して確認

`Preview Production Build` は `Build for Production` に依存しているため、プレビュー実行時に先にビルドされます。

## プロジェクト構成

```text
pages/
	.vscode/
		settings.json      # ワークスペース用ターミナル設定
		tasks.json         # ビルド/起動タスク
	src/
		main.tsx           # エントリポイント
		App.tsx            # 画面ルートコンポーネント
		index.css          # グローバルスタイル
		App.css            # App用スタイル
	index.html           # HTML テンプレート
	setup.bat            # ローカル Node.js 管理と各種コマンド入口
	vite.config.ts       # Vite 設定（base を含む）
	package.json         # npm scripts と依存関係
	tsconfig.json        # TypeScript 設定
```

## 開発時のルール（運用）

- グローバル Node.js のインストールは不要
- ローカル Node.js は `.tools/node/current` に配置
- npm キャッシュは `.cache` に配置
- `node_modules` はプロジェクト配下に配置

## GitHub Pages デプロイ

- `main` ブランチに push
- GitHub Actions が自動でビルド
- `dist/` を GitHub Pages へデプロイ

初回のみ、GitHub リポジトリの Settings > Pages > Source を `GitHub Actions` に設定してください。

## Vite base 設定について

`vite.config.ts` の `base: '/pages/'` はリポジトリ名に合わせた設定です。

- リポジトリ名を変更した場合は `base` も合わせて変更してください
- 例: リポジトリ名が `my-site` の場合は `base: '/my-site/'`

## ページ一覧

### Word Game (`/word-game`)

しりとりスプラトゥーン。

- しりとりの要領で単語をつないでいくゲーム
- 入力した単語の長さ・希少度などに応じてスコアが変動する

### データダービー (`/data-derby`)

バーチャートレースの着順を予想するゲーム。

- CSV データを読み込んでバーチャートレースをアニメーション再生
- レース開始前に着順を予想し、結果に応じてスコアを算出
- サンプルデータ (`public/sample-data/`) をそのまま利用可能
- 独自 CSV をアップロードしてプレイすることも可能

### 絵画クレーンゲーム (`/art-crane-game`)

記憶頼りに絵画でクレーンゲーム。

**ゲームの流れ（3ステップ）**

1. **STEP1 – 問題設定**: 例題4問から選ぶか、独自画像をアップロードして出題内容を作る
2. **STEP2 – プレイ**: 絵画の一部を隠した状態でクレーンを操作し、答えの位置を指定する
   - 右ボタン長押し → 離す → 上ボタン長押し → 離す の順番で操作
   - 離した時点でクレーンが止まる
3. **STEP3 – 結果**: 全体画像が公開され、スコアと正解位置を確認する

**主な機能**

| 機能 | 内容 |
|---|---|
| 例題4問 | フェルメール・葛飾北斎・ゴッホ・モネの名画 |
| 独自問題 | 画像アップロード＋問題文＋正解座標をクリックで設定 |
| カスタム問題保存 | localStorage に保存、リスト表示・削除・再プレイ可能 |
| 結果ポップアップ | 2秒後に出現、パネル外タップで非表示・再表示切り替え |
| デバッグ座標表示 | 結果画面で画像をクリックすると正規化座標 (0〜1) を表示 |

**例題の正解座標を調整する方法**

1. 例題でプレイしてリザルト画面へ進む
2. 正解にしたい位置をクリック → 座標ラベル (`x: 0.XX, y: 0.XX`) が表示される
3. [src/pages/ArtCraneGame.tsx](src/pages/ArtCraneGame.tsx) の `SAMPLE_QUESTIONS` 内 `targetPoint` を書き換える

### 残像ドッジ (`/echo-dodge`)

6秒前の自分が敵になるアクションゲーム。

- 矢印キー / WASD、またはステージを押した（タッチした）場所へ移動
- 黄色い玉を取るとスコア加算（残像が多いほど高得点）
- 6秒ごとに直前6秒の自分の動きが残像になり、同じ軌跡をループし続ける（最大10体）
- 実体化した残像に触れるとゲームオーバー。ベストスコアは localStorage に保存
- ロジックは [src/hooks/useEchoDodgeGame.ts](src/hooks/useEchoDodgeGame.ts)、画面は [src/pages/EchoDodge.tsx](src/pages/EchoDodge.tsx)

### とろ (`/toro`)

「と」と「ろ」の2ボタンだけで遊ぶ、スマホ向けの言葉あそび。

- ボタンを押すと音が鳴り、入力した文字が下に、その意味の絵が上に表示される
- 入力した文字列は右から入り、古い文字ほど左奥へ小さく流れていく。入力中の文字数も表示
- 画像も同じく右手前から左上の消失点へ遠近法で小さくなっていく（一定サイズ以下にはならず消えない）
- 1文の上限は 10,000 文字。解析は文末から1回なめる動的計画法で、1万文字でも数ms
- 1秒以上入力がないとリザルト画面へ。全文をつなげた音声を流し、読んでいる画像をハイライトする。⏩ で ×1/×2/×4/×8 の早送り、⏭ でスキップ
- スコア = 各画像の点数の合計（単語ごとの `points`、とろとろ1回につき +50）。ベストは localStorage に保存
- 単語: と(戸/都/兎)、ろ(炉/路)、とと(おさかな)、ととと(よろける)、とろ(トロ/瀞)、ろと(ロトの剣/ロト6)、とろろ、ととろ、とろとろ(ねむい/煮込み)
- 同じ読みの単語は文ごとにランダム。`weight` で出やすさを調整できる（トロ:瀞 = 3:1）
- 「とろとろ」は後ろに単語が続けば修飾、単体なら状態として表示
- 文法: `とろとろX` → Xがとろとろになる（重ねがけ可）、`XとY` → XとYが並ぶ
- 見つけた単語・文法は図鑑に記録（localStorage）。PC では T / R キーでも入力できる
- 単語と文法は [src/lib/toroParser.ts](src/lib/toroParser.ts) の `DICTIONARY` で管理。`image` に `public/` からの相対パスを書くと、絵文字の代わりにその画像を表示する
- 音声: ボタンを押すたびに、その時点で最後にできた単語の声を再生（と → 戸の声、続けて ろ → トロの声）。連打時は前の声を止める
- 音声ファイルは `public/sounds/toro/` に置き、`DICTIONARY` の各単語の `sound` で指定する（指定なし・読み込み失敗時は合成音）

### 色彩検定爆弾処理班💣 (`/color-bomb`)

オペレーターの指示どおりの色のコードを切って爆弾を解除する、スマホ向けのゲーム（プロトタイプ）。

- 初回だけイントロが流れる（タップで送る・スキップ可。見たら二度と出ない。localStorage `color-bomb-intro-seen`）
- 指示どおりのコードを規定本数切るとタイマーが止まって解除成功。違うコードを切るか時間切れで爆発
- 終了後は全コードに色名とカラーコードを表示し、切ったコードと正解を示す（答え合わせ）
- ジャンルごとにレベルがあり、同じレベルを 3 回解除すると同じジャンルの次のレベルが解放される（localStorage `color-bomb-progress`）
- ジャンル「基本」: 基本の六色 / 中間色 / カラーコード / 伝統色 / 似て非なる色（「橙色ではなく、オレンジ色を切れ」）/ 総合試験
- ジャンル「和色大辞典」: 日本の伝統色 465 色。紅・黄金・翠・紫と墨の巻（系統別）/ 読みの巻（ひらがなで指示）/ 符号の巻（カラーコード）/ そっくりさんの巻（近い色ばかり）/ 和色皆伝
- 和色図鑑: 正しく切った和色が記録され、465 色が埋まっていく（localStorage `color-bomb-dex`）
- 配線は色名・読み・カラーコードがすべて別々になるように選ぶ。レベルごとに配線どうしの最低限の色の差（`minGap`）を決めて難しさを調整
- レベルと指示の作り方は [src/lib/colorBomb.ts](src/lib/colorBomb.ts)、基本ジャンルの色は [src/lib/colorBombData.ts](src/lib/colorBombData.ts)（JIS 慣用色名などの近似値）
- 和色 465 色のデータは [src/lib/wairoData.ts](src/lib/wairoData.ts)（出典: [和色大辞典](https://www.colordic.org/w)）。系統分けや色の距離は [src/lib/wairo.ts](src/lib/wairo.ts)
- 効果音は Web Audio でその場で合成（[src/hooks/useColorBombSound.ts](src/hooks/useColorBombSound.ts)）

### 全員天才IQテスト🧠 (`/genius-iq`)

天才しかいない世界で IQ テストを受け、「凡人」と認めてもらうことを目指すゲーム。IQ は低いほど良い。

- 4 択の問題が 8 問（32 問から出題）。制限時間は 1 問 8 秒
- 審査員は何でもほめる: 正解、まちがいの答え（問題ごとの難癖）、1.8 秒より早い回答、6.5 秒より遅い回答、時間切れ
- IQ 100 から始まり、ほめられるたびに掛け算で増える（正解 ×10、ほかのほめどころ ×3）。ほめどころが 1 つもないときだけ「凡」のハンコで ×1（最低 100、最高 約 65 兆）
- 最終 IQ でランクと「凡人認定証 / 天才認定証」（1 万以下で凡人）を出す。数字はぐるぐる回って増える。最低記録は localStorage `genius-iq-best`
- 問題とほめ言葉は [src/lib/geniusIqQuestions.ts](src/lib/geniusIqQuestions.ts)（各問、ほめ言葉のないまちがいが 1 つ）、評価とランクは [src/lib/geniusIq.ts](src/lib/geniusIq.ts)
- 効果音は Web Audio でその場で合成（[src/hooks/useGeniusIqSound.ts](src/hooks/useGeniusIqSound.ts)）

### プレゼント交換くじ🎁 (`/gift-exchange`)

クリスマスのプレゼント交換会で、誰が誰にプレゼントを渡すかを 1 人ずつ演出つきで発表するツール。

- メンバーを登録（4〜50 人。「、」区切りでまとめて追加可）。途中で閉じても続きから再開できる（localStorage `gift-exchange-session`）
- 決まりごと（[src/lib/giftExchange.ts](src/lib/giftExchange.ts)）
  - 自分には渡さない
  - 発表の順番もくじで決め、1 人ずつ発表する
  - 最後の 2 人の段階で結果が分かりきらない: 残り 2 人の渡す人が、残りのもらう人に含まれないようにする（最後まで五分五分）
  - それより前でも「この人はもう 1 人にしか渡せない」状態をできるだけ作らない（4 人のときは途中で 1 回だけ確定することがある）
  - 公平さ: 条件を満たす（順番, 組み合わせ）を一様に選ぶ。条件が名前の入れかえに対して対称なので、どの 2 人の組も確率 1/(人数-1)
- 演出は [src/components/giftEffects/](src/components/giftEffects/) に 1 つずつ置き、`index.ts` の `EFFECTS` に登録する（目標 50 種類。いまはルーレット・プレゼントボックス・あみだくじの 3 種類）
  - 演出は `EffectProps`（渡す人・もらう人・候補・効果音）を受け取り、もらう人に決まるところまで見せて `onDone` を呼ぶ
  - 「おまかせ」だと毎回ちがう演出になる。最後の 1 組は決まっているので、演出なしでドラムロールだけ
- 効果音は Web Audio でその場で合成（[src/hooks/useGiftSound.ts](src/hooks/useGiftSound.ts)）

### About / Works / Blog / Contact

現時点では静的なプレースホルダーページです。

