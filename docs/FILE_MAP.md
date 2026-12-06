# 現行構成・物理論理ファイル対応表

基準: v2.18 テストブランチ。下記は実装済み構成と目標構成を区別する。

## 実行時の位置関係

ブラウザ (HTML/CSS/JS、ソロ判定・UI・localStorage)
  → HTTPS JSON /api/*
  → Cloudflare Worker (server/worker.mjs)
  → API コントローラー (server/controllers/api.mjs)
  → 現段階では同ファイル内の業務処理・SQL
  → D1 (env.DB)

本番とテストは別 Worker・別 D1。ブラウザにDB接続情報や秘密を渡さない。
静的ページは dist/ または dist-test/ から配信。ソロは主にブラウザ内で完結。
オンラインの票・回数制限・結果判定はサーバーが正。

## 物理名・論理名・責務（実装済み）

| 物理名（パス） | 論理名 | 責務 |
|---|---|---|
| index.html | 画面テンプレート | HTML骨格 |
| src/bootstrap.js | 起動処理 | 初期ロード |
| src/styles/game.css | 画面スタイル | CSS |
| src/game/01-core-audio.js | 基盤・音響 | 共通処理・BGM |
| src/game/02-venues-rules.js | 会場・ルール | ルール定義と処理 |
| src/game/03-profile-demographics.js | プロフィール・属性 | 年齢・性別等 |
| src/game/04-archetypes.js | キャラクター類型 | キャラ処理 |
| src/game/05-cpu-rules.js | CPUロジック | CPU判断 |
| src/game/06-room-matching.js | 部屋生成・抽選 | クライアント側の部屋処理 |
| src/game/07-state-progress.js | 状態・進行管理 | state、実績、端末保存 |
| src/game/08-skills-ui.js | スキル・開始UI | スキル・ゲーム開始等 |
| src/game/09-opinion-interactions.js | 意見・反応 | 表明・反応処理 |
| src/game/10-discussion.js | 議論 | 会話処理 |
| src/game/11-monitor-voting.js | モニター・投票 | 投票確認等 |
| src/game/12-results.js | 結果 | 結果処理 |
| src/game/13-novel-casualties.js | 演出・脱落者 | ノベル演出等 |
| src/game/14-render.js | 画面描画 | DOM、モーダル、イベント登録 |
| src/game/15-menus-settings-debug.js | メニュー・設定 | タイトル・設定・デバッグ |
| src/game/online-humanity.js | 全人類オンライン接続 | API呼び出し・オンラインUI・状態更新 |
| src/data/venues.js | 会場データ | コンテンツ定義 |
| src/data/dialogues.js | 会話データ | 発言定義 |
| src/data/flavor-texts.js | 描写データ | 描写定義 |
| src/data/character-dialogues.js | 固有キャラ会話 | 発言定義 |
| src/data/characters.js | キャラクターデータ | キャラ定義 |
| src/data/personalities.js | 性格データ | 性格定義 |
| src/data/release-notes.js | 公開更新情報 | バージョン別のネタバレなし変更概要 |
| docs/DEVELOPMENT_HISTORY.md | 過去の開発記録 | 詳細な旧履歴（ネタバレ注意） |
| src/data/skills.js | スキルデータ | スキル定義 |
| src/media/・assets/ | 素材 | 画像等 |
| server/worker.mjs | サーバー入口 | 静的配信、テスト認証、API委譲、例外捕捉 |
| server/controllers/api.mjs | API制御層（暫定） | ルーティング、認証、業務処理、SQL |
| server/http/response.mjs | HTTP応答共通処理 | JSON応答、API例外 |
| server/domain/opinion-selection.mjs | 意見抽選ルール | 未取得優先・重複抑制 |
| server/matching.mjs | 部屋抽選・生死判定 | 純粋なルール処理 |
| server/cpu-backfill.mjs | CPU補完 | CPU票と初期部屋作成 |
| server/cpu-opinions.mjs | CPU意見生成 | サーバー側CPU発言 |
| server/staging-auth.mjs | テスト認証 | テスト環境のアクセス制御 |
| server/staging-check.mjs | テスト確認画面 | テスト専用検証 |
| migrations/ | DB定義 | スキーマ変更履歴 |
| scripts/assemble.mjs | ソース組立 | 24断片を共有スコープで連結 |
| scripts/build.mjs | ビルド | 本番/テスト差分、CSP、構文検査 |
| wrangler.jsonc / wrangler.test.jsonc | 環境設定 | Worker・D1・静的配信設定 |

## 目標構成（未実装部分を含む）

軽量なポート＆アダプター（ヘキサゴナル）を採用する方針。
サーバー: worker → controller → application/service → domain。
ServiceはRepositoryの契約に依存し、D1実装を外側のアダプターとして注入する。
DomainはHTTP、D1、DOMを参照しない。RepositoryはSQLとDB変換を担当。
トランザクション境界（D1 batch）は分割によって壊さない。
フロント: view / controller / state / api / game / data を順次分離し、ES Modulesに移行する。
JavaScript・HTML・CSS・現行DB・URL・ゲーム仕様を維持する。React/TypeScript導入は別判断。

| 目標パス | 論理名 | 責務 |
|---|---|---|
| server/controllers/ | API制御 | HTTP入力・応答 |
| server/services/ | ユースケース | 投票・入室・意見の進行 |
| server/domain/ | ドメイン | 生死判定・抽選・制約 |
| server/repositories/ | D1アダプター | SQL・永続化 |
| server/middleware/ | 共通制御 | 認証・レート制限 |
| src/views/ | 画面表示 | 状態からDOMへ |
| src/controllers/ | 操作制御 | イベント・ユースケース |
| src/state/ | 状態管理 | 状態変更と描画通知 |
| src/api/ | 通信アダプター | fetch・エラー変換 |
| src/game/ | ゲームロジック | ソロの処理 |
| src/data/ | コンテンツ定義 | 定義と処理の分離 |

## 移行順序

1. Worker入口とAPI処理を分離（今回）。HTTP契約、SQL、既存exportを保持。
2. 回帰テストを整備して、APIごとにServiceとRepositoryを抽出。
3. 純粋なドメイン関数とデータ定義を分離。
4. フロントのAPI・状態・描画の依存関係を明示し、段階的にES Modules化。
5. ランキング・カスタムマッチ追加前に回帰確認。

今回の検証: 元のapi関数本文が完全一致すること、連結したサーバーコードの構文を確認。
実環境でのモジュール解決・D1統合・ブラウザ回帰・Cloudflareビルドは未実施。

## v2.19 意見抽選の重複抑制
従来は人間が少ない場合に毎回人間を優先して同一人物を再表示していた。純粋関数 server/domain/opinion-selection.mjs（意見抽選ルール）に抽選を分離。固定候補集合では未取得の人間→未取得のCPU→全候補消化後の再抽選の順。抽選周期の境界では可能な限り直前の人物を避け、残候補1人なら1件だけ返す。同一操作内の重複なし。候補集合が他の利用者の投票・投稿で変化する場合は履歴を再構成する方式のため重複し得る。DB変更なし。固定候補集合0〜10人間×0〜10CPU×20種seed×5回（12100ケース）検証。実環境未確認。

## v2.20 公開更新情報とリリース整理
タイトルに「更新情報」を追加。既プレイ端末で未読バージョンならNEWを表示し、閲覧時に端末内で既読化。初回には自動表示しない。公開版の概要だけをsrc/data/release-notes.jsとCHANGELOG.mdに記録し、旧CHANGELOGはdocs/DEVELOPMENT_HISTORY.mdに保存。能力詳細・隠し条件・確率を公開更新情報に含めない。v2.18とv2.19の修正は今回の公開版v2.20に統合。これ以前の履歴は確認済みの公開番号のみ掲載し、古い開発番号の不整合は推測で補完しない。DB変更なし。変更JS構文確認済み、全体ビルド・実機未確認。

## v2.21 プレイヤーフィードバック（テスト用）
終了済みの詳細結果画面から「タイトルへ戻る」を押し、タイトルを描画した直後に任意アンケートを提示（端末単位7日間隔、デバッグ・途中回戦・初回起動・再挑戦除外）。終了時のモードと結果はタイトル初期化前に取得する。設定から任意送信可能。評価1〜5または自由記入、カテゴリ、モード・難易度・結果・版、サーバー時刻を保存。匿名セッション・同一Origin・回数制限・入力検証、UUIDによる二重登録防止。公開読取APIなし。新規D1マイグレーション migrations/0009_player_feedback.sql をテストDBに適用後に送信確認すること。本番未反映。管理画面は別タスク。ソロの結果メタデータは自己申告で集計上の参考値。

## v2.22 アンケート導線修正（テスト）
終了結果からタイトルへ戻る場合と再挑戦する場合の両方を対象にする。再挑戦はアンケートのスキップ・閉じる後に既存の開始処理へ進む。結果ボタンに重複登録されていた汎用startリスナーを除外。旧表示済みキーの影響を避けるためキーを更新し、実際に表示できた場合のみ7日間の抑制を記録する。途中回戦・初回起動・デバッグは対象外。DB変更なし（既存0009の適用は必要）。構文と表示条件・継続処理のモック確認、実機未確認。
