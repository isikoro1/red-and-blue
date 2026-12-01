# 非同期オンライン基盤（開発中）
対象は全人類ルームの匿名セッション・参加・投票。ソロ版には変更を加えない。現段階では本番設定を変更せず、ゲームUI未接続・公開停止のままとする。
- D1: migrations/0001_online.sql。実票は部屋とプレイヤーの複合主キーで重複防止。CPU・テスト票は投入しない。
- 匿名セッション: HttpOnly / Secure / SameSite=Strict Cookie、DBにはトークンのSHA-256のみ。IPはセッション発行制限に限り秘密ソルト付きハッシュを使用。BAN回避対策・期限付きレコード掃除は追加実装が必要。
- API: GET /api/health, POST /api/session, POST /api/humanity/join, GET /api/humanity/result?roomId=..., POST /api/humanity/vote。書き込みは同一Originのみ。投票前は合計票数のみ、投票後は選択と集計を返す。集計は現時点のスナップショットで変化する。
- マッチング: v1.96 の票数帯の重み・25%新規作成・1000票閾値を適用。参加済みの部屋で再投票させないため候補から除外する。全候補が既投票なら再参加の扱いは要決定。1000部屋超のページングと同時joinの一意性は追加検証が必要。
- opinions/reactions/reports はスキーマのみ。公開API未実装。投稿のモデレーション、通報の自動非表示、XSS対策、プライバシーポリシー、制限データの掃除、Bot対策を公開前に実装する。
- UI接続時、既存全人類のローカル票・架空人数をサーバー集計に置換する。初回プレイ・既存セーブ移行、赤子CPUの扱い、以降のオンライン回戦は別途実装。サーバー障害時に偽のオンライン結果を出さない。

## テスト環境の準備
D1のテストDBを作成し、別Workerの設定に main=server/worker.mjs、assets.binding=ASSETS、assets.run_worker_first=["/api/*"]、d1_databases の DB binding と実DB ID、ONLINE_ENABLED=false を指定する。RATE_LIMIT_SALT は secret として設定。migrations を適用後、ローカルまたはアクセス制限済みテスト環境でのみ有効化する。実DB IDを推測してコミットしない。既存 wrangler.jsonc は変更しない。
テスト: node --test server/matching.test.mjs。本番/テストビルド、D1統合、並行投票、再送、認証・Origin・入力サイズ、停止フラグ、既存ソロの回帰を確認する。今回の実行結果は未確認。
