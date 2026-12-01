# 実装設計・保守方針

## 現行構成
単一 index.html に HTML/CSS/JavaScript（インラインscript 2本）、埋め込み人物・会場画像、Web AudioによるBGMを収録。外部通信はCSP connect-src 'none' で禁止。実行状態はメモリ、進行・設定等はlocalStorage。ビルドツール不要。

## コードの索引
| 責務 | 主な関数・変数 |
|---|---|
| 会場・参加者・CPU初期化 | buildRoom, roomSizes, soloStages, cpuTraits, cpuWeights |
| 判定 | originalRule, variedSoloRules, chooseSoloRule, judge, blackOutcome |
| 状態遷移 | begin, start, completed, recordResult, advanceSurvival |
| 観察 | doObserve, observationPlan, observationIndices, prepareObservation, observationFeed, visibleAttitude |
| 会話 | soloConversation, discussionFlow, conversationMood, specialOpinion |
| 表明・投票 | publishDeclaration, socialDeclaration, setFearChoice, changeCpuChoice |
| 反応 | soloAgreeChoice, canSoloReact, soloReact |
| 表示 | portraitLine, opinionCard, declarationClass, declarationStatus, traitMarkup |
| スキル | skillNames, skillRarity, skillMaxLevel, skillCandidates, showSkillChoice, attemptHack |
| 結果 | sampleResultIndices, roundResultData, collectEnding |

## データと不変条件
room.people は生成された参加者、room.counts は実票の集計。who.choice は実投票、who.publicDeclaration は公開色、who.lastSpokenDeclaration は直近の発言色。op.declaredColor は個別発言の表明色、op.newDeclaration は強調対象、op.invalidatedDeclaration は無効化済み発言。ログを再描画するだけで抽選し直さない。人数・実票の整合性を保ち、表示用抽出で全件データを破壊しない。行動数は0以上。未表明と辞退を混同しない。

## 永続化
主なキー：rb-progress-v1, rb-collection-v1, rb-achievements-v1, rb-profile-v1, rb-bgm-volume, rb-text-speed, rb-human-declarations-v1, rb-feedback-v1, rb-rule-proposals-v1。現行は端末ローカルのみ。スキルはラン開始時にリセット。ファイルURLでのlocalStorage挙動はブラウザ依存のため公開前確認。

## 保守ルール（提案）
- 仕様変更は実装・仕様書・CHANGELOG・関連テストを同一コミットで更新。
- 確率は百分率とポイント差を区別。乱数注入可能な関数を優先し境界値をテスト。
- インラインJS変更時はCSP SHA-256を再計算し、両scriptを node --check。
- 公開用とデバッグ用の区別を明示。初期実装の単一HTMLをそのまま保存し、別コミットでCSS/JS分離を検討。
- 秘密情報、配信用・個人用アカウントの識別情報、実ユーザー発言を無断でコミットしない。

## 現在の既知課題
ALLOW_TEST_CPU=true、seedVotes空、fixtureVotesあり。オンライン表記に対して通信なし。公開前の方針決定が必要。発言カードの人物状態は現在のwho参照を使うため、過去の発言と後の表明が食い違う可能性がある。画像に適用する性格別CSS filter は発光も変色させ得る。v1.95は観察カードの整列のみ修正。ブラウザでの検証が必要。フィードバック保存のversion文字列は0.38のまま。外部素材の権利・ライセンスは未確認。

v1.96: humanityMatch / humanityRoomKey を追加。従来の全人類キーを部屋0として引き継ぎ、新規部屋は末尾にIDを追加。全人類の実票は500件制限から除外（localStorage容量上限は残る）。本番ではサーバー側の永続化・原子的な部屋割当が必要。


## v1.97 交渉
- 自分の色表明は不要。交渉時に赤・青・辞退（黒は黒ボタン有効時）を選択する。行動消費は確定時に1回、既存の逆上等の追加消費は維持。表明禁止時は不可。自分の表明は変更しない。
- 検証項目：未表明で交渉、色選択、戻る、行動0、表明禁止、黒の有無、既存表明の保持。

## v1.98 難易度・表明の信頼性
- 初回全人類プレイ後、イージー（3戦）・ノーマル（5戦）を選択可能。ノーマル生存クリアでハード（8戦）、エンドレス、ブラック（ソロのみ）を解禁。未解禁項目は非表示。既存clear5を引き継ぐ。
- ソロのイージーもスキル習得あり。オンラインは従来通りスキルなし。ハードは通常ソロの5戦目以降の会場設定を継続、黒ボタンなし。
- 通常CPU表明は実投票と別管理。性格別基礎嘘率＋(回戦-1)×性格別補正、上限95%。同一人物・同一投票先では嘘抽選を保持。虚言癖・サイコパスの発言にも嘘率上限95%を適用。恐怖状態の通常挙動は維持。全人類は1回戦相当。
- 例: 優しい1%/+1pt、論理的3%/+2.5pt、利己的45%/+5pt、冷酷75%/+3pt、狡猾40%/+6pt、その他4%/+3pt。


## v1.99 嘘率調整
英雄気質・単純は初期0%、+0.25pt/回戦。優しいは初期1%、+0.5pt/回戦。虚言癖は初期85%、+2.5pt/回戦。通常の表明抽選は全性格95%上限。虚言癖の交渉時も同じ表明抽選を利用する。Nodeで初期値・上限・虚言癖の真実と嘘・キャッシュ保持を検証。特殊能力による強制表明は別処理。

## v2.00
モニターから `state.modal.kind=hack` へ遷移し、`attemptHack` と `room.hack` を再利用する。

## v2.01
ハッカーは skillMaxLevel でLv3を上限とし、hackChance は初期50%、追加Lvごと20ポイント、最大90%。

## v2.02 賞金計算
`prizePool` は公開情報のみ、`prize` は確定結果の生存者数を参照する。狡猾の期待賞金計算にも山分け方式を反映。一般CPUのリスク指標は従来通り。

- `rerollCost` の固定基礎費用を100倍に変更（割合加算は維持）。


## v2.04 観察ログ
観察時点の人物状態を observationInitial / observationPortrait に保存し、ログ描画は現在の公開表明と分離する。animateObservationSequence はカード単位で表示。発言生成の段階で件数予算を制限する。

### 裏切り実績
CPUに playerInfluencedChoice を保持し、投票先の変更で破棄する。結果確定時に全脱落者データを使って betrayalAchievements を一度評価する。

- animateObservationSequence: chat-pending / chat-arrival と CSS 変数でカード単位の表示を制御。


## v2.09
- 熱血（レア、最大Lv3）：LvごとにCPU表明率+10pt、嘘率-15pt。純真（エピック、最大Lv1）：嘘率-40pt。加算・下限0%。
- 色表明を含む発言は同色の再表明も背景色を表示。通常の発言は対象外。
- テスト：スキル上限、補正の下限、表明の背景色、通常発言の背景を確認すること。

- ソロリアクションの選択状態を aria-pressed と disabled で表現し、CSSで区別する。


### v2.11
`animateObservationSequence` は Web Animations API と描画フレームを利用し、未表示カードはレイアウトから除外する。


### v2.12 リロール費用
従来の基礎費用と割合加算を合計した額の1/3（円単位切り上げ）。初回666,667円。回戦・回数による増額は維持。


## v2.13
- 狂乱のカリスマは観察会話でも発動。既存の威圧防御・一度限り・赤青票30%反転を維持。
- 観察ログは即時テキスト設定でもカード単位でフェード表示。標準750ms、16px移動。OSの動き軽減時は移動なし。
- ブラウザ確認項目：会話発動前後の表明、再発動防止、即時設定での逐次表示。


## v2.14 観察ログ表示
観察ログはテキスト速度・OSの動き軽減設定に関係なく、Web Animations APIで700msのフェードと18pxの移動を行い、790ms間隔で表示する。ログ領域の高さを先に確保する。

### v2.16
`animateObservationSequence` は `novelDelay` を利用し、`skipNovel` が観察演出を `finishNovel` で終了する。


## v2.18
ブラックモードの観察会話で、未判明の殺人鬼が発言する際に25%で正体を公開し、会話を中断してパニックへ移行。既存の襲撃処理は維持。v2.17で欠落したCPU補助関数・CSP・ポートレート戻り値・ソロ属性の適用条件も修復。

## v219
soloArchetypes / soloPortraitAssets をキーで結合。新規JPEGはHTMLへ埋め込み、ZIPにも原画像を収録。cpuOpinion は基礎発言の投票表明を維持し、publishDeclaration は嘘率処理後に口調を適用。


## v220 実験版UI・プロフィール画像
- 設定のゲーム画面で従来版（既定）/実験版を選択、端末内保存。実験版は広い画面で3カラム、狭い画面は中央のみ。会話の左欄は開始時の公開状態。
- 全人類・オンライン開始時に年齢性別に合う既存一般画像を選択可能。未指定は自動。画像IDをプロフィール・端末内投票記録に保存。サーバー同期なし。
- 構文検査済み。ブラウザ操作・秘密会場・選択保存の通し確認は未実施。


## v221 観察ログの密度調整
- 発言抽選30%は維持し、しぐさ40%→25%、何もなし30%→45%。
- ソロ会話の追加フレーバー分岐22%→10%。通常の応答・表明・特殊能力は維持。
- 確認項目：観察ログのしぐさ減少、表明と特殊能力の維持、アニメーション速度・スキップの回帰。構文確認済み、ブラウザ未確認。


## v222–v223 個性キャラクター
ソロ限定でマッチョ、元刑事、修道女、占い師、ホスト、キャバ嬢を追加。全15種類の専用画像を384px JPEGに統一し、既存9種類もリアル調素材へ差し替え。ゲーマー画像に合わせ属性を若年男性へ変更。専用表明・通常発言・しぐさを追加。既存抽選率・特殊能力は維持。


## v224
ホスト・キャバ嬢の背景を暗い無地に変更。賞金対象モードでは投票直前の残り行動回数 n を保存し、生存時の賞金を floor(賞金総額 × (1+0.25n) / 生存者数) とする。全人類モードは対象外。棄権は0円。検証: 残り0/1/4回で1/1.25/2倍、死亡0円。ブラウザ未検証。


## v225
狂乱のカリスマは通常抽選で3回戦以降のみ出現。1・2回戦は重み0、3回戦以降の重みと能力は従来通り。境界値1〜4回戦の単体検証済み。

## v226
venueFeedback が直近の inlineOpinion・extraOpinions・disruptionNotice を描画する。表明等の処理後は doObserve(venue) に戻る。


## v227
- 見渡す：直近の行動結果を会場描写より前に配置。
- モニター：出来事と取得済み発言を単一の回戦内ログに統合。発生順に追加し、発言本文を確定時に保存する。
- 検証：表明→会話→特殊能力→賛同の順序、再表示時の重複防止、個室の非表示を確認すること。


## v228 モニタータブ
ステータス・ルール・参加者データ・ログの4タブを固定表示。ハッキングは独立したヘッダー操作で、戻ると選択タブを復元。秘密部屋の開示制限を維持。矢印キーでタブ移動。ブラウザでの表示検証は未実施。


## v2.30
HTML変更後は全インラインスクリプトのSHA-256を再計算し、CSPと一致することを確認する。v2.29の通知統合は維持。

## v2.31
イージー（3回戦）クリアまたはノーマルクリアでエンドレス・ブラックを解禁。ハードはノーマルクリアのまま。既存クリア記録にも適用。


## v2.32 インタビュアー
アンコモン、最大Lv4。直接質問の基本行動消費を20/30/40/50%で免除。残り0回では質問不可。追加の議論イベントによる増減は従来通り。発動通知を記録する。


## ソース分離（refactor/source-split）
index.html はテンプレート、src/styles/game.css はスタイル、src/bootstrap.js は起動処理、src/game/ は既存順序を維持する15の責務別JavaScript断片。src/media/ と assets/solo-portraits/ にJPEGを配置。scripts/assemble.mjs はビルド時に従来のHTMLと同一の内容を再構成し、scripts/build.mjs が既存の本番・テスト変換とCSP検査を実施する。断片は共有スコープであり、独立モジュールではない。公開成果物は従来と同じ dist/index.html と assets/。

### ゲームデータ層（段階移行）
`src/data/` はコンテンツ定義を保持し、`src/game/` は処理を保持する。現段階では assemble.mjs が順序付きで連結するため、独立ES Modulesではない。スキル効果計算、ルール判定、実績判定と分散したイベント文の移行は今後の作業とする。

## 初期CPU補完・キャンペーン名称（開発中）
- 初期3部屋のID 1/2/3 を入室時に不足分だけ作成し、CPU初期枠10/50/100をサーバー側で決定的な疑似乱数列として管理。実投票1票につき末尾CPU1票を除外。実票・実参加者・CPUを区別し、投票前は色別集計を返さない。既存DBの票・参加者を保持し、追加SQL適用不要。新規部屋の閾値は実票のみ。個別CPU人物・発言は未接続。
- UIのソロモード名称をキャンペーンモード（オフライン）に変更。内部識別子・セーブは維持。テスト用ブランチのみ更新、本番未変更。単体テスト追加、実行・ビルド・実機未確認。

## MVPテスト版（2026-12-01）
初期10部屋・各CPU10票、未投票初期部屋をID順に選択。既存DBを保持。11回目以降の再投票・部屋別ルールは未実装。簡易観察画面はCPUの仕草と人間の色表明・承認済みコメントを表示、実票を公開しない。コメントは既存 opinions.hidden=1 で保存し、公開APIでは本文を空にする。D1で hidden=0 にすると承認、1に戻すと本文非公開。色のみの投稿は空白を保存。通報は既存 reports に保存。同一Origin、匿名認証、回数制限、SQLバインド、DOM textContent。テスト認証必須の自分の票リセットを追加。既存人物画像・会話演出、賛否、再プレイ、攻撃テスト、本番設定は未完了。ビルド・実機未確認。

## CPU表明の多様化（2026-12-01）
初期CPUの約75%が表明、表明者の約20%が実票と逆の色を表明する。残りは未表明。部屋IDとCPU番号から安定した疑似乱数で理由・仕草を選ぶ。実票の減少に合わせCPUも減少。公開APIは番号・表明・本文のみ返し、実票や嘘フラグを返さない（現行の公開ソース上の決定的票生成は推測可能なため、公開前に秘密シード等を検討）。人間の投稿を先に表示しCPUを明記、テキストはtextContentで表示。テスト追加、実行・デプロイ未確認。

## オンライン人物表示の復旧
CPUに安定した年代・性別・画像選択用seed・仕草を付与。既存portraitForとportrait-lineを再利用。人間の投稿は登録済み任意プロフィールのみ表示し、未指定は不明扱い。実票・嘘フラグ・未承認本文は返さない。DOM textContentと既存の画像アセットのみ使用。既存DB変更不要。CPU発言分布は維持。単体テストの期待フィールド更新、ビルド・実機未確認。

## オンラインMVP公開（2026-12-01）
本番D1の8テーブル・本番Workerデプロイ・healthのdatabase=true/sessionConfigured=trueを利用者画面で確認。公開ビルドのサーバー接続とCSP connect-src selfを有効化し、デバッグ・fixture無効を維持。本番オンラインフラグをtrueに設定、Secret欠落時はAPI停止、本番debug APIは認証前に404。CPU票は既存の決定的生成方式を維持（公開ソースから推測可能）。11回目以降の再入室は未実装。コメントの承認はD1で管理。公開前レビューではバインドSQL、承認待ち本文除外、textContentを確認。ブラウザXSS・D1統合・本番回帰は未実施。緊急時は本番WorkerのONLINE_ENABLED=falseに戻す（再デプロイ時はwrangler設定も戻す）。
