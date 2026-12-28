export interface PointItem {
  title: string;
  detail: string;
}

export interface WorkItem {
  id: string;
  index: string;
  category: 'tool' | 'team' | 'solo';
  featured?: boolean;
  isPickup?: boolean;
  pickupCaption?: string;
  genre: string;
  title: string;
  duration?: string;
  role: string;
  summary: string;
  points: string;
  designPoints: PointItem[];
  implPoints: PointItem[];
  improvement: string;
  tags: string[];
  posterSrc: string;
  videoSrc: string;
  youtubeId?: string;
  videoPageUrl: string;
  buildUrl?: string;
  githubUrl?: string;
  codePageUrl?: string;
}

export interface ArchCase {
  id: string;
  tabLabel: string;
  projectTitle: string;
  projectScope: string;
  showDiagram?: boolean;
  purpose: string;
  rationale: string;
  beforeLabel: string;
  beforeTitle: string;
  beforePoints: string[];
  afterLabel: string;
  afterTitle: string;
  afterPoints: string[];
}

export interface DiagramNode {
  id: 'core' | 'portraits' | 'commands' | 'localization' | 'project';
  label: string;
  subtitle: string;
  layer: string;
  description: string;
  constraint: string;
}

export const PROFILE = {
  name: '前田 清斗',
  romanName: 'Maeda Kiyoto',
  roleTitle: 'ゲームプログラマ（クライアント / システム実装）',
  graduation: '2028年卒見込',
  affiliation: '専門学校 国際理工カレッジ ゲームクリエイター科 プログラマーコース（2028年卒見込）',
  lead: 'C++・Unityを用いたゲームロジック・物理・AIの実装力と、使う人を見据えた設計の両立に取り組んでいます。',
  greeting: [
    'Unity（C#）やC++を中心に、ゲームの挙動・当たり判定・AI・物理演算といった根幹部分の実装に取り組んでいます。',
    '高校時代の部活動（ロボット相撲）でのモノづくり経験をきっかけに、プログラムで思い通りの挙動を作り込む楽しさを知りました。単なる実装にとどまらず、他のメンバーや自分が扱いやすい構造設計も意識しながら開発を続けています。'
  ],
  email: 'kiyoto.school@gmail.com',
  githubMain: 'https://github.com/kiyochann',
  githubMainHandle: '@kiyochann',
  githubSub: 'https://github.com/purkinako-spec',
  githubSubHandle: '@purkinako-spec',
  keyFacts: [
    { label: 'Focus', value: 'Gameplay · Physics · System Design' },
    { label: 'Core Stack', value: 'C++ · C# · Unity · Siv3D · JavaScript · Git' },
    { label: 'Strength', value: 'ゲーム実装力 × 使う人目線の設計' },
    { label: 'Affiliation', value: '国際理工カレッジ (2028年卒見込)' }
  ]
};

export const WORKS: WorkItem[] = [
  {
    id: 'dialogue-system',
    index: '01',
    category: 'tool',
    featured: true,
    genre: 'System Design / Unity',
    title: 'DialogueSystem',
    duration: '2カ月〜',
    role: '個人開発（設計・全機能実装）',
    summary:
      '「企画やシナリオ担当者が迷わず使え、後から仕様が増えても壊れない」ことを目的に設計した会話システム基盤。コア処理と演出・ローカライズ等の拡張機能を明確に分離し、実際にチーム制作の「帰り路」と「Monochrome（仮称）」の両方へ組み込んで運用しています。',
    points:
      '「人が使うこと」を最優先に、プログラミング知識がなくても直感的に会話分岐を組めるノードUIと、既存プロジェクトへ導入しやすいインターフェース設計に注力。仕様変更時にもコア部分を触らずに機能追加できる疎結合な構造を実現し、「帰り路」の恐怖イベント連動や「Monochrome（仮称）」の会話進行基盤として実際に採用しています。',
    designPoints: [
      {
        title: 'コアとプラグインの疎結合分離',
        detail: '進行制御（DialogueCore）と演出・翻訳等を独立させ、仕様変更時もコア無改修で拡張可能に'
      },
      {
        title: '非エンジニア前提の操作・導入IF',
        detail: 'コード不要で会話分岐を組めるノードUIと、UPM経由で既存プロジェクトへ即導入できる窓口を設計'
      }
    ],
    implPoints: [
      {
        title: 'GraphView ノードエディタ拡張',
        detail: 'TypeCacheによる分岐ハンドラー自動列挙・Playmode中の再生ノード把握に対応'
      },
      {
        title: '文字送り同期インラインパーサー',
        detail: 'TMPタグを残しつつ独自コマンド位置をサロゲートペア対応で算出し、非同期演出の完了を待機'
      },
      {
        title: 'Addressables 非破壊ローカライズ',
        detail: 'IDialogueTextResolverで翻訳解決し、言語切替時は共有フォントのキャッシュを維持して選択解放'
      }
    ],
    improvement:
      '今後はさらにチームメンバーがデバッグしやすいよう、実行中ノードのリアルタイムハイライトや入力ミスを防ぐバリデーション機能を強化したいと考えています。',
    tags: ['Unity', 'C#', 'システム設計', 'UX/使いやすさ', '疎結合'],
    posterSrc: '/assets/aistudio/dialogue_6400238b.png',
    videoSrc: 'https://purkinako-spec.github.io/ShareRepository/dialogueSystem.mp4',
    youtubeId: 'ML_tuBJDlZA',
    videoPageUrl: 'https://youtu.be/ML_tuBJDlZA',
    githubUrl: 'https://github.com/kiyochann/DialogueSystem',
    codePageUrl: './code-dialogue-system.html'
  },
  {
    id: 'shooting-game',
    index: '02',
    category: 'solo',
    featured: true,
    genre: '2.5D Shooting',
    title: 'ShootingGame（AI不使用/クラス設計）',
    duration: '2カ月',
    role: '個人開発',
    summary:
      'AIを使わず、Siv3D（C++）で完全に自力で作り切った2.5Dシューティングゲーム。',
    points:
      '完全な2D画面上で3軸それぞれのサイズをクラスに持たせることで当たり判定の複雑化を防ぎ、各エンティティのサイズ変更にも柔軟に対応できる設計を実現しました。',
    designPoints: [
      {
        title: '継承・ポリモーフィズムによる基底クラス設計',
        detail: 'protected等のアクセス制御を適切に設定し、エンティティ共通処理と派生挙動を整理'
      },
      {
        title: '2D画面上での疑似3軸（X/Y/Z）サイズモデル',
        detail: '各エンティティに3軸サイズを持たせることで2.5D空間の当たり判定複雑化を抑制'
      },
      {
        title: 'Map基底クラスによる地形・レイヤー管理',
        detail:
          'マップもMap基底クラスを継承したMapTile（静的タイル）とMapAnimation（アニメーションタイル）で構成し、レイヤー番号で描画順を制御しています。'
      }
    ],
    implPoints: [
      {
        title: 'C++ / Siv3D によるゲームループ構築',
        detail: '自機・敵・弾幕の更新と描画順（奥行きソート）を制御'
      },
      {
        title: 'サイズ変更に追従する当たり判定実装',
        detail: 'エンティティ単位の3軸パラメータを用いた柔軟な衝突判定を実装'
      }
    ],
    improvement:
      '敵の弾幕生成時に都度メモリ確保を行っていたため、オブジェクトプーリングを導入してGC・メモリ断片化を抑える設計へ改善したいです。',
    tags: ['C++', 'Siv3D', 'オブジェクト指向設計'],
    posterSrc: '/assets/aistudio/shooting_9ea549c2.png',
    videoSrc: 'https://purkinako-spec.github.io/ShareRepository/Shooting.mp4',
    videoPageUrl: 'https://purkinako-spec.github.io/ShareRepository/Shooting.mp4',
    buildUrl: '/downloads/ShootingGame.zip',
    githubUrl: 'https://github.com/kiyochann/ShootingGame',
    codePageUrl: './code-shooting-game.html'
  },
  {
    id: 'unity-drawing-system',
    index: '03',
    category: 'solo',
    genre: 'Tool / Package',
    title: 'UnityDrawingSystem',
    role: '個人開発',
    summary:
      '他のUnityプロジェクトにUPM経由で簡単にインポートできる汎用お絵描きシステムパッケージ。ペンタブ筆圧検知、2D/3D両対応、レイヤー合成、Undo/Redo、PNG/JPG/SVGエクスポート、類似度採点システムを備えています。',
    points:
      'プレハブ配置だけで即座に導入できる設計と、Commandパターンによる無制限Undo/Redo、SSIMやIoUを用いたリアルタイム類似度採点・差分ヒートマップ生成を実装しました。',
    designPoints: [
      {
        title: 'プレハブ配置だけで即座に導入できる設計',
        detail: 'UPMパッケージ化とRuntime/Editorアセンブリ分離により、別プロジェクトへそのまま組み込み可能'
      },
      {
        title: '2D/3D共通キャンバス & 採点エンジン分離',
        detail: 'IScoringEngineを共通IFとし、用途に応じて類似度・IoUなどの採点方式を柔軟に差し替え可能'
      }
    ],
    implPoints: [
      {
        title: 'Commandパターンによる無制限 Undo / Redo',
        detail: 'ストローク履歴とテクスチャスナップショットを退避・復元し安全な履歴操作を実現'
      },
      {
        title: 'リアルタイム類似度採点・差分ヒートマップ',
        detail: 'SSIM・正規化IoU（256×256外接矩形正規化）を用いて位置/スケールズレに強い採点と可視化を実装'
      },
      {
        title: 'GL.QUADS バッチ描画 & HLSLレイヤー合成',
        detail: 'ペンタブ筆圧補間・カスタムシェーダー合成に加え、PNG / JPG / SVGベクター出力に対応'
      }
    ],
    improvement:
      '高解像度キャンバスでのブラシ連続描画時のGPU負荷軽減（CommandBufferのバッチ化）と、モバイル端末でのペン入力レイテンシ改善が今後の課題です。',
    tags: ['Unity', 'C#', 'UPMパッケージ', 'GPUシェーダー'],
    posterSrc: '/assets/aistudio/drawing_f0ee7db7.png',
    videoSrc: 'https://purkinako-spec.github.io/ShareRepository/UnityDrawingSystem.mp4',
    videoPageUrl: 'https://purkinako-spec.github.io/ShareRepository/UnityDrawingSystem.mp4',
    githubUrl: 'https://github.com/purkinako-spec/UnityDrawingSystem',
    codePageUrl: './code-unity-drawing-system.html'
  },
  {
    id: 'robot-sumo',
    index: '04',
    category: 'solo',
    genre: 'Simulation',
    title: 'ロボット相撲シミュレータ',
    duration: '2カ月',
    role: '個人開発',
    summary:
      '実競技「ロボット相撲」の動作原理をゲーム感覚でスクリプティングして学べるシリアスゲーム。高校時代の部活動の経験をもとに開発。',
    points:
      '改行や空白を含むフリーテキスト入力から命令語と引数を安全に取り出す字句解析器を自作し、トークン配列の境界チェックで配列外参照を防止。実競技のロボットに合わせて車輪・センサ配置や挙動を忠実に再現しました。',
    designPoints: [
      {
        title: '実競技のルール・車体構造を反映した設計',
        detail: '高校部活動の知見をもとに車輪・センサ配置や挙動モデルを再現し、試行錯誤しやすい構成に'
      },
      {
        title: '安全性を優先した独自スクリプト仕様',
        detail: 'フリーテキスト入力の記述揺れや不正記述でもクラッシュしない境界前提の解析フローを設計'
      }
    ],
    implPoints: [
      {
        title: '字句解析器（Lexer / Parser）の自作',
        detail: '改行・空白を含む入力から命令語と引数を切り出し、トークン配列の境界チェックで配列外参照を防止'
      },
      {
        title: 'ロボット挙動・センサ判定の実装',
        detail: '土俵検知や相手検知センサの反応に応じたモータ制御ロジックを構築'
      }
    ],
    improvement:
      '現在はスクリプティング機能が中心でゲームループが未完成なため、今後はセンサ種類の拡充とステージ・対戦AIの作り込みを進めたいです。',
    tags: ['Unity', 'C#', '構文解析 (Parser)', 'シミュレーション'],
    posterSrc: '/assets/aistudio/robot_c3116918.png',
    videoSrc: 'https://purkinako-spec.github.io/ShareRepository/Robot.mp4',
    youtubeId: 'GhKgn-QVFMM',
    videoPageUrl: 'https://youtu.be/GhKgn-QVFMM',
    buildUrl: 'https://github.com/kiyochann/RobotSumoSimulator/blob/main/Build.zip',
    githubUrl: 'https://github.com/kiyochann/RobotSumoSimulator'
  },
  {
    id: 'kaerimiti',
    index: '05',
    category: 'team',
    isPickup: true,
    pickupCaption: 'DialogueSystem実装・ホラー演出連動＆サウンドシステム',
    genre: 'Casual Horror',
    title: '帰り路 (チーム制作)',
    duration: '8カ月〜',
    role: 'ゲームプレイ, サウンド',
    summary:
      '学内チームで制作中のホラーアドベンチャーゲーム。不気味な夜道を帰りながら展開されるストーリー体験に対し、自作の「DialogueSystem」の実装とサウンドシステムを担当しています。',
    points:
      '自作のDialogueSystemを導入して会話進行とホラーイベント発火を疎結合に連動させるとともに、没入感・恐怖感を引き立てるサウンドシステムの設計・実装を担当しました。',
    designPoints: [
      {
        title: 'DialogueSystem による会話・恐怖演出連動',
        detail: '自作の汎用会話基盤（DialogueSystem）を組み込み、プランナーが意図するタイミングで恐怖イベントを発火できる構造を構築'
      },
      {
        title: '没入感を高める空間サウンド設計',
        detail: 'シーン状況や進行フラグに応じて環境音・恐怖SEを滑らかに切り替えられる音響制御を設計'
      }
    ],
    implPoints: [
      {
        title: 'DialogueSystem 実装・シナリオフラグ連携',
        detail: '会話ノードの進行に応じたイベントコマンド実行とシナリオフラグ更新を統合実装'
      },
      {
        title: '空間・演出用サウンドシステム',
        detail: 'シーン状況に応じた環境音・恐怖SEの再生制御とフェード管理を構築'
      }
    ],
    improvement:
      '長期チーム制作初期の課題をきっかけに設計した DialogueSystem を本作へ組み込み、汎用システムとしての実践検証と本制作の演出強化を両立させています。',
    tags: ['Unity', 'C#', 'DialogueSystem', 'チーム開発', 'サウンドシステム'],
    posterSrc: '/assets/aistudio/kaerimiti_78364fca.png',
    videoSrc: 'https://purkinako-spec.github.io/ShareRepository/kaerimiti.mp4',
    youtubeId: '275uJzGWrTo',
    videoPageUrl: 'https://youtu.be/275uJzGWrTo',
    buildUrl: 'https://purkinako-spec.github.io/ShareRepository/kaerimiti.zip'
  },
  {
    id: 'monochrome',
    index: '06',
    category: 'team',
    genre: 'Adventure / Team',
    title: 'Monochrome（仮称）',
    role: 'プログラム全般（学外チーム制作）',
    summary:
      '学校外のデザイナー・プランナーと協力して制作中のアドベンチャーゲームの実装基盤プロジェクト。自作パッケージの「DialogueSystem」と「UnityDrawingSystem」を組み込み、会話・描画ギミック・エリア遷移・マルチデバイス入力を一貫して制御しています。',
    points:
      '自作のDialogueSystemとUnityDrawingSystemをUPM経由で実プロジェクトへ統合。Time.timeScaleに依存しないコンポーネント単位の停止・Additiveシーン遷移と、ビットフラグ方式のActionBlockerによる多重操作ロックの一元管理を実装しました。',
    designPoints: [
      {
        title: 'DialogueSystem & UnityDrawingSystem 統合',
        detail: '自作の会話基盤と描画・採点パッケージをUPM経由で導入し、本編の進行制御と疎結合に連携'
      },
      {
        title: 'Time.timeScale 非依存の休止 & 多重ロック制御',
        detail: 'boolフラグの乱立を排し、会話・描画・ミニゲーム中でも安全に一時停止・復帰できる一元窓口を設計'
      }
    ],
    implPoints: [
      {
        title: 'ビットフラグ方式 ActionBlocker',
        detail: 'Dialogue / Drawing / Transition / Menu / Minigame 等をビット演算で合成し、解除漏れを防止'
      },
      {
        title: 'Additive ミニゲーム連携 & マルチデバイス入力',
        detail: 'MinigameConnectorでフェード〜加算ロード〜復帰を統括し、New Input SystemでPC/Gamepad/Touchを自動切替'
      }
    ],
    improvement:
      '検証用プロジェクトのため、今後は本開発プロジェクトへの基盤移植と、DialogueSystem・UnityDrawingSystem連携を含めたUIナビゲーションの自動テスト整備を進める予定です。',
    tags: ['Unity', 'C#', 'DialogueSystem', 'UnityDrawingSystem', 'New Input System', 'チーム開発'],
    posterSrc: '/assets/aistudio/monochrome_e9e3ebbe.png',
    videoSrc: 'https://purkinako-spec.github.io/ShareRepository/MonochromeTextanimTest.mp4',
    videoPageUrl: 'https://purkinako-spec.github.io/ShareRepository/MonochromeTextanimTest.mp4',
    githubUrl: 'https://github.com/purkinako-spec/Monochrome',
    codePageUrl: './code-monochrome.html'
  },
  {
    id: 'fastaway',
    index: '07',
    category: 'team',
    genre: 'Run Action',
    title: 'FASTAWAY',
    duration: '1カ月',
    role: '全てのプログラミング',
    summary:
      '学内ゲームジャムにて制作した横スクロールランアクション。JavaScriptとWWS.jsライブラリを用いて開発。',
    points:
      '短期間ながら7つのステージを制作。各ステージに固有の敵と、それぞれ独自行動パターンを持つボスAIを実装してボリュームを創出。',
    designPoints: [
      {
        title: '短期ジャム向けステージ構成の分割',
        detail: '1カ月という制約の中で7ステージ分の進行と演出を破綻なく組み込める構造を採用'
      }
    ],
    implPoints: [
      {
        title: '7ステージ分の固有敵 & ボスAI実装',
        detail: '各ステージごとに異なる行動パターンを持つボスAIとギミックをJavaScript / WWS.jsで全実装'
      }
    ],
    improvement:
      'ゲームジャム特有の短納期の中で全ステージを実装できましたが、ボスAIの行動定義をコード直書きからデータ駆動（JSON等）にするとさらに拡張しやすくなります。',
    tags: ['JavaScript', 'WWS.js', 'ゲームジャム', 'ボスAI'],
    posterSrc: '/assets/aistudio/fastaway_676cab05.png',
    videoSrc: 'https://purkinako-spec.github.io/ShareRepository/run.mp4',
    videoPageUrl: 'https://purkinako-spec.github.io/ShareRepository/run.mp4',
    buildUrl: '/downloads/FAST_AWAY.zip',
    githubUrl: 'https://github.com/kiyochann/FastAWay'
  },
  {
    id: 'soukoban',
    index: '08',
    category: 'solo',
    genre: 'Puzzle',
    title: '倉庫番の再現',
    duration: '1カ月',
    role: '個人開発',
    summary:
      'Unityを用いて「倉庫番」のゲーム挙動を忠実に再現。ゲーム細部の観察力と実装力を高める目的で制作。',
    points:
      'プレイヤーや箱の移動の違和感を徹底的に排除するため、移動や押す挙動のパラメータを細部までチューニング。',
    designPoints: [
      {
        title: '観察に基づくゲームメカニクス分解',
        detail: '原作の入力受付やグリッド移動のルールを整理し、手触りの違和感をなくす仕様を設計'
      }
    ],
    implPoints: [
      {
        title: '移動・箱押しパラメータの微調整',
        detail: '移動速度や押す際のレスポンスを細部までチューニングし、パズルとしての操作感を再現'
      }
    ],
    improvement:
      '基本メカニクスの再現は達成できましたが、今後はUndo（手戻し）機能やステージエディタを追加してパズルとしての完成度を高めたいです。',
    tags: ['Unity', 'C#', 'ゲームメカニクス'],
    posterSrc: '/assets/aistudio/soukoban_72e2ebe5.png',
    videoSrc: 'https://purkinako-spec.github.io/ShareRepository/sokoban.mp4',
    videoPageUrl: 'https://purkinako-spec.github.io/ShareRepository/sokoban.mp4',
    githubUrl: 'https://github.com/kiyochann/soukoban'
  },
  {
    id: 'mario-reproduction',
    index: '09',
    category: 'solo',
    genre: '2D Action',
    title: 'スーパーマリオブラザーズ 1-1 再現',
    duration: '1カ月',
    role: '個人開発',
    summary:
      'JavaScriptとHTML5 Canvas APIを用いて初代スーパーマリオブラザーズの1-1ステージを忠実に再現したブラウザゲーム。',
    points:
      '60FPSの独自物理演算（可変ジャンプ・慣性・加速度）や16x16タイル判定、ポール滑りから城への自動歩行まで忠実なゴール演出を徹底再現。',
    designPoints: [
      {
        title: '60FPS固定更新 & 16×16タイル空間設計',
        detail: 'フレームレートに左右されない挙動とブロック単位の正確な衝突判定を分離設計'
      }
    ],
    implPoints: [
      {
        title: '独自物理演算 & ゴール演出再現',
        detail: '可変ジャンプ・慣性・加速度計算に加え、ポール滑り〜城への自動歩行シーケンスをCanvas APIで実装'
      }
    ],
    improvement:
      '挙動再現に注力したため単一ステージのみの実装となっています。今後はタイルマップデータの外部JSON化による複数ステージ対応を行いたいです。',
    tags: ['JavaScript', 'HTML5 Canvas', '物理演算', 'ゲームメカニクス'],
    posterSrc: '/assets/aistudio/mario_fc9f1632.png',
    videoSrc:
      'https://purkinako-spec.github.io/ShareRepository/%E4%BD%9C%E5%93%81%E5%AE%9F%E6%BC%94%E5%8B%95%E7%94%BB%EF%BC%88%E3%82%B9%E3%83%BC%E3%83%91%E3%83%BC%E3%83%9E%E3%83%AA%E3%82%AA%E3%83%96%E3%83%A9%E3%82%B6%E3%83%BC%E3%82%BA1-1%E5%86%8D%E7%8F%BE%EF%BC%89.mp4',
    videoPageUrl:
      'https://purkinako-spec.github.io/ShareRepository/%E4%BD%9C%E5%93%81%E5%AE%9F%E6%BC%94%E5%8B%95%E7%94%BB%EF%BC%88%E3%82%B9%E3%83%BC%E3%83%91%E3%83%BC%E3%83%9E%E3%83%AA%E3%82%AA%E3%83%96%E3%83%A9%E3%82%B6%E3%83%BC%E3%82%BA1-1%E5%86%8D%E7%8F%BE%EF%BC%89.mp4',
    buildUrl: '/downloads/marioReproduction.zip',
    githubUrl: 'https://github.com/kiyochann/marioReproduction'
  }
];

export const ARCH_CASES: ArchCase[] = [
  {
    id: 'dialogue',
    tabLabel: 'Case 01 · 汎用会話システム（DialogueSystem）',
    projectTitle: 'DialogueSystem',
    projectScope: '自主制作 · Unity UPMパッケージ',
    showDiagram: true,
    purpose:
      'チーム制作（ホラーゲーム「帰り路」）初期に会話とイベント実装が密結合になった反省から、どのゲームでも再利用でき、プランナー等の非エンジニアでも直感的に会話演出を組める汎用会話基盤を構築して実制作（帰り路・Monochrome等）へ再導入すること。',
    rationale:
      '進行制御（コア）と拡張演出（プラグイン群）を分離することで、プロジェクトごとに必要な機能だけを着脱でき、Git URL から UPM 経由で即座に他プロジェクトへ移植できるため。',
    beforeLabel: '案A（見送り）· 個別スクリプト直書き方式',
    beforeTitle: 'シーン・NPCごとの個別実装',
    beforePoints: [
      '会話テキスト・分岐・イベント発火を各NPCスクリプト内に直接記述',
      '初期実装は速いが、NPCや演出パターンが増えるたびに既存コードの修正コストが増大',
      '非エンジニアがプログラムを触らずに会話演出や分岐を調整できない'
    ],
    afterLabel: '案B（採用）· コアと拡張プラグインの分離設計',
    afterTitle: 'モジュール式ノードベース設計',
    afterPoints: [
      '進行の核（DialogueCore）と演出群（立ち絵・音声・分岐・演出コマンド等）を疎結合に分離',
      'ノードエディタUIにより、コードを書かずに会話分岐やインライン演出を構築可能',
      '外部差し替え用 IDialogueTextResolver による非破壊ローカライズと UPM パッケージ化を実現'
    ]
  },
  {
    id: 'blocker',
    tabLabel: 'Case 02 · 状態・入力制御（Monochrome（仮称））',
    projectTitle: 'Monochrome（仮称）',
    projectScope: '学外チーム制作 · アドベンチャーゲーム基盤',
    purpose:
      '会話中・釣りミニゲーム中・エリア遷移中にフィールド側の入力・時間・カメラ・音声を安全に停止して自然に復帰させること、および PC / Gamepad / Touch のマルチデバイス操作へ対応すること。',
    rationale:
      'Time.timeScale = 0 による環境アニメーションの硬直を防ぎつつ、会話・遷移・メニュー・ミニゲームが重なっても操作ロックの解除漏れや競合を起こさず、入力デバイスに応じたプロンプト表示も統一できるため。',
    beforeLabel: '案A（見送り）· TimeScale停止 & boolフラグ乱立',
    beforeTitle: '全体時間停止と個別フラグによる制御',
    beforePoints: [
      'Time.timeScale = 0 で停止すると、背景の環境アニメーションや UI 演出まで止まり復帰も硬直化',
      'isTalking / isMenuOpen 等の bool を各スクリプトに個別配置すると、多重ロック時に解除漏れや競合が発生',
      '旧来のハードコード入力では PC / Gamepad / Touch 間の操作・UI表記切替が困難'
    ],
    afterLabel: '案B（採用）· コンポーネント待機 & ActionBlocker',
    afterTitle: 'ビットフラグ一元管理 & Additive非同期遷移',
    afterPoints: [
      'Time.timeScale に頼らずコンポーネント単位で待機化し、ミニゲームはフィールドを休止して Additive ロード',
      'ビットフラグ方式の ActionBlocker（Dialogue / Transition / Menu / Minigame 等）で多重ロックを一元管理',
      'New Input System + InputDeviceManager により接続デバイスを自動判別し操作ガイドを動的切替'
    ]
  }
];

export const DIAGRAM_NODES: DiagramNode[] = [
  {
    id: 'core',
    label: '会話進行コア',
    subtitle: 'DialogueCore（進行・状態管理）',
    layer: '① 中核システム（必須コア）',
    description:
      '会話データの流れ・選択肢の待機・スキップ制御だけを担当する「エンジン本体」です。画面の見た目や音声再生に依存せず、イベント通知だけを外に送るため、どんなゲームにもそのまま載せ替えられます。',
    constraint: 'UIや演出処理を持たない純粋な進行ロジック'
  },
  {
    id: 'portraits',
    label: '立ち絵・音声演出',
    subtitle: 'Portraits / Audio プラグイン',
    layer: '② 拡張プラグイン例（表現・サウンド）',
    description:
      'セリフ切り替え時のキャラクター立ち絵差分・表情変化・ボイスや効果音の再生を担当する拡張機能です。立ち絵を使わない3Dゲーム等ではこの機能を外して導入できます。',
    constraint: 'コアからの通知を受け取るだけの独立モジュール（着脱可能）'
  },
  {
    id: 'commands',
    label: '分岐・演出コマンド',
    subtitle: 'Branching / Commands プラグイン',
    layer: '② 拡張プラグイン例（演出・ゲーム連動）',
    description:
      '文章中に埋め込んだ独自タグ（文字揺れ・一時停止・フラグ更新など）を読み取り、会話とゲーム内イベントを連動させます。プログラマーに頼らず会話演出を調整できます。',
    constraint: 'インラインタグ解析と独自コマンドの追加登録に対応'
  },
  {
    id: 'localization',
    label: '多言語・フォント切替',
    subtitle: 'Localization / Fonts プラグイン',
    layer: '② 拡張プラグイン例（翻訳・文字表示）',
    description:
      '文字列解決窓口（IDialogueTextResolver）を差し替えることで、元の会話データを書き換えずに多言語翻訳データや言語ごとのフォントへ安全に切り替えられます。',
    constraint: '元データを書き換えない非破壊ローカライズ設計'
  },
  {
    id: 'project',
    label: '導入先のゲーム本体',
    subtitle: 'Unity Project（UPM導入先）',
    layer: '③ 利用するゲーム側（出力先）',
    description:
      'Unity Package Manager（Git URL）から取り込み、上記のコア＋必要な拡張機能だけを組み合わせて使う層です。プランナーは専用ノード画面上でセリフや分岐を直接編集できます。',
    constraint: 'UPM経由の簡単導入・非エンジニア向けのノード編集UI'
  }
];

export const SKILLS = [
  {
    name: 'Unity / C#',
    summary:
      'エディタ拡張（ノードベースUI）、UPMパッケージ化、New Input System によるマルチデバイス対応、会話・描画・採点システムの設計実装が可能。'
  },
  {
    name: 'C++ (Siv3D)',
    summary:
      '継承・ポリモーフィズムを用いたオブジェクト指向設計、2.5Dシューティングゲームの個人開発、Siv3Dゲームジャムへの参加経験。'
  },
  {
    name: 'JavaScript (HTML5 Canvas / WWS.js)',
    summary:
      'ゲームジャムでの全プログラム担当（7ステージ・ボスAI実装）、60FPSの物理演算・タイル判定によるアクション挙動再現。'
  },
  {
    name: 'C / Arduino / チーム開発 (Git)',
    summary:
      '高校ロボット相撲部でのラジコン・自律制御プログラム制作（全日本大会出場）。学内外のプランナー・デザイナーとの仕様整理および Git 連携。'
  }
];

export const SELF_PR = {
  headline: '開発チームの意図を汲み取り、ゲームという形に落とし込む力',
  introParagraphs: [
    '私は、開発チームのアイデアや意図を汲み取り、プログラマーとしてゲームという形に落とし込むことが得意です。学内外でのチーム開発を通して、まだ具体化されていないアイデアや曖昧な状態の企画から必要な情報を引き出し、チームメンバーと確認を重ねながらゲーム制作を進めてきました。',
    'プランナーには目指す体験や面白さの核を確認し、デザイナーには画面上での見せ方を直接確認して微調整を行うことで、関わる全員の意図を理解した上で適切なデータ構造や処理を設計・実装しています。',
    'また、会話からイベントを発生させる課題に対しては、会話自体を独立したシステムとして設計し、その中でイベント発生フラグを立てる構造を構築しました。この学びを活かし、現在は汎用的なUnity向けダイアログシステムの開発にも取り組んでいます。'
  ],
  strengths: [
    {
      title: '1. 相手の意図をくみ取り、周囲と連携する力',
      body: '自分の考えだけで進めず、メンバーが何を実現したいのかを理解し、不明点や不足情報を確認しながら認識を合わせて開発を進めます。'
    },
    {
      title: '2. 変更を見据えて、実装方法を考える力',
      body: 'チーム制作でNPCの実装方法を見直し、共通部分をまとめた構造へ再設計したことで、NPCや会話・演出の追加に強い基盤を実現しました。'
    },
    {
      title: '3. 使用環境や操縦者に合わせて、プログラムを調整する力',
      body: '高校のロボット相撲部では部員全員のロボットのプログラムを担当し、車体ごとのモーター設定やコントローラー入力方式・デッドゾーン、特殊アーム専用システムまで細かく調整しました。'
    }
  ],
  visionParagraphs: [
    'プログラマーとしてゲーム制作に関わり、そのゲームを通してユーザーの心を動かすことが就職活動の軸です。遊んだユーザーに楽しさや面白さを感じてもらうことにやりがいを感じています。',
    '入社初期はクライアントエンジニアとして操作感や演出、安定したゲームロジックの実装に取り組み、将来的にはエディタ拡張やシミュレータ制作の経験を活かして、チーム全体の制作を加速させる内製ツールや基盤設計を主導したいと考えています。'
  ]
};
