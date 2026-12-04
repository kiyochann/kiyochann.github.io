# ポートフォリオ更新ログ・情報まとめ (UPDATE_LOG.md)

更新日: 2026-12-02

## 1. 参照した情報源
- **GitHub アカウント 1 (`kiyochann`)**
  - `kiyochann.github.io`: ポートフォリオ本体
  - `DialogueSystem`: Unity 向けモジュール式ノードベース会話システム（UPMパッケージ対応）
  - `RobotSumoSimulator`: ロボット相撲シミュレータ
  - `ShootingGame`: C++ (Siv3D) 2.5D シューティング
  - `FastAWay`: JavaScript (WWS.js) ランアクション
  - `soukoban`: Unity 倉庫番再現
  - `marioReproduction`: JavaScript (HTML5 Canvas) スーパーマリオブラザーズ 1-1 再現
- **GitHub アカウント 2 (`purkinako-spec`)**
  - `UnityDrawingSystem`: Unity 汎用お絵描きシステムパッケージ（UPM対応・筆圧検知・レイヤー・採点システム）
  - `Monochrome`: 学外チーム制作アドベンチャーの実装基盤検証プロジェクト（ActionBlocker / Additiveシーン遷移 / Input System）
  - `ShareRepository`: 作品動画（`.mp4`）・ビルドファイル共有用
- **ローカルプロジェクト (`Documents\GitHub`)**
  - `DialogueSystem\README.md`: コア（`DialogueCore`）とプラグイン（`DialoguePlugins`）の分離設計、インライン演出コマンド、非破壊ローカライズ、UPMインストール手順を参照
  - `UnityDrawingSystem\README.md`: 2D/3D両対応、Commandパターン Undo/Redo、PNG/JPG/SVG出力、類似度採点システムを参照
  - `Monochrome\DEVLOG.md` / `ReadMeForTeacher.txt`: `Time.timeScale` 非依存の停止制御、ビットフラグ `ActionBlocker`、学外チーム制作の位置づけを参照
  - `ShareRepository\*.mp4`: 全作品のループ再生動画および `UnityDrawingSystem` / `Monochrome` のサムネイル画像（`images/drawing.png`, `images/monochrome.png`）を抽出
- **就活プロフィール・自己PR資料（サポーターズ / キャリアマップ）**
  - 所属: 専門学校 国際理工カレッジ クリエイター学部 ゲームクリエイター科 プログラマーコース（2028年卒業見込み）
  - 志望職種: ゲームプログラマ（クライアント / ツール開発）
  - 自己PR・3つの強み（意図の汲み取りと連携／変更を見据えた実装設計／使用環境や操縦者に合わせた調整）を反映
  - スキル具体内容（Unity/C#, C++ (Siv3D), JavaScript, C/Arduino, Gitチーム開発）を反映

---

## 2. 今回の主な変更点
1. **新規作品の追加 & 既存作品の最新化 (`index.html`)**
   - `UnityDrawingSystem` と `Monochrome` を追加し、動画からサムネイル画像（`images/drawing.png`, `images/monochrome.png`）を生成。
   - `DialogueSystem`、`ロボット相撲シミュレータ`、`ShootingGame` の説明・工夫点を最新情報へ更新。
   - 掲載全9作品のサムネイルを `ShareRepository` の `.mp4` を用いた無音自動ループ再生（`poster` 画像付き）に変更。
2. **モーダルウィンドウの実装 (`index.html`, `style.css`, `script.js`)**
   - **自己PRモーダル (`#pr-modal`)**: Notion経由を廃止し、サポーターズ・キャリアマップベースの自己PR・3つの強み・将来のビジョンをサイト内で直接閲覧可能に。
   - **作品詳細モーダル (`#work-modal`)**: カード全体または「詳細を見る →」ボタンから開き、「1. 作品概要・動画 / 2. 開発環境・担当箇所 / 3. 技術的なこだわり / 4. 反省点・今後の改善案」の4構造で表示。
3. **Notionリンクの削除 (`index.html`)**
   - 作品カード・Contact・モーダル内の Notion 関連リンクをすべて削除。
4. **UI・情報設計の整理 (`index.html`, `style.css`, `script.js`)**
   - 明るい無彩色ベース（`#F4F6F9` / `#FFFFFF`）＋エメラルドアクセント（`#059669`）へ刷新。
   - Hero を名刺代わりのコンパクト構成にし、カード一覧は「サムネイル・タイトル・技術タグ」に絞って詳細をモーダルへ集約。
   - `02 // ARCHITECTURE_DIFF` に `DialogueSystem` / `Monochrome` の Before/After 比較タブと `DialogueSystem` の SVG アーキテクチャ図解を追加。
   - 右端固定のチャプターミニマップ（現在地インジケーター）を追加。
   - スキルセクションの「％表記」を廃止し、具体的な実装可能内容のテキストリストへ変更。
   - 制作物と無関係な装飾ロジック（汎用Canvas背景・汎用物理デモ）を削除。

---

## 3. 現在の変更ファイル一覧
- `index.html`（更新）
- `style.css`（更新）
- `script.js`（更新）
- `images/drawing.png`（新規生成）
- `images/monochrome.png`（新規生成）
- `UPDATE_LOG.md`（新規作成）
