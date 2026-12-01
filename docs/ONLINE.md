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

## テストDB作成後の手順
テストDB作成済み（利用者確認）。wrangler.test.jsonc に接続設定を追加。本番設定は未変更。公開URLなし、ONLINE_ENABLED=false を維持する。
ローカルでリポジトリを取得し、feature/online-foundation を checkout した上で、次を実行する。

```sh
npx wrangler login
npx wrangler d1 migrations apply red-and-blue-test --remote --config wrangler.test.jsonc
npx wrangler d1 execute red-and-blue-test --remote --config wrangler.test.jsonc --command "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
```

上記 remote 適用手順は未構築DB用。現在の red-and-blue-test はダッシュボードで初期SQLを適用済みのため、0001 を再実行しない。Wranglerの適用履歴との整合は今後確認する。RATE_LIMIT_SALT は公開リポジトリに保存しない。ローカルでの API 統合テストとアクセス制限の確認後にのみオンラインを有効化する。

## テストDBの構築確認（2026-12-01）
利用者のD1コンソールでゲーム用8テーブル、count_vote トリガー、rooms の id=1 / kind=humanity / vote_count=0 を確認済み。ダッシュボードから初期SQLを手動適用した。Workersのデプロイ、DBバインディング実接続、API動作は未確認。本番WorkerにテストDBを接続しない。

## テスト環境の認証
Zero Trust の超過課金同意を避け、テスト専用 Basic 認証を追加。wrangler.test.jsonc は assets.run_worker_first=true と STAGING_AUTH_REQUIRED=true を指定。全静的アセットとAPIに認証を要求し、秘密値がない場合は503。STAGING_USERNAME と STAGING_PASSWORD（ASCII、24文字以上のランダム値）はテストWorkerのランタイム Secret に登録する。GitHubへ保存しない。HTTPSのみ使用。ドメイン追加は認証版デプロイと秘密設定の後。未認証401、誤パスワード401、正しい認証、静的アセットとAPIの保護を実機確認する。二段階認証は未実装。ONLINE_ENABLED=false は維持。テストコードを追加したが実行未確認。

## API統合確認画面
認証済みテスト環境専用 /online-check を追加。health は実際のD1クエリで初期ルーム存在を確認し、セッション用秘密値の設定有無も返す。テスト設定だけ ONLINE_ENABLED=true。RATE_LIMIT_SALT をランタイムSecretに設定するまでは新規匿名セッションを発行しない。画面でDB確認、匿名参加、赤青棄権、再送、結果更新を試す。既存ゲーム画面への直接接続は未実装。本番は未変更。実行テスト未実施。

## ゲーム本体への初期接続
テストビルドの全人類（非デバッグ）のみ serverRoomId を使用。既存画面と原典ルールを維持し、参加者数は memberships の件数、結果は投票済みの集計。CPU・fixture・localStorage票を混入させない。未接続の発言・観察・他オンラインモードは暫定停止。再送は同一票を維持し、同一部屋の端末進行の重複記録を抑制。全員棄権時の生存を既存 judge に合わせる。通信失敗時は再試行または戻る。テストビルドのみ CSP connect-src self。本番未変更。利用者の専用画面で初回青票と重複防止を確認、新規ゲーム連携は未検証。

- 既投票部屋へのフォールバックを禁止。未投票候補なしの場合は409 no_unplayed_room。テスト票を持つ既存セッションでは未投票の別ブラウザセッションで検証する。新規部屋の閾値は維持する。

## 初期CPU補完・キャンペーン名称（開発中）
- 初期3部屋のID 1/2/3 を入室時に不足分だけ作成し、CPU初期枠10/50/100をサーバー側で決定的な疑似乱数列として管理。実投票1票につき末尾CPU1票を除外。実票・実参加者・CPUを区別し、投票前は色別集計を返さない。既存DBの票・参加者を保持し、追加SQL適用不要。新規部屋の閾値は実票のみ。個別CPU人物・発言は未接続。
- UIのソロモード名称をキャンペーンモード（オフライン）に変更。内部識別子・セーブは維持。テスト用ブランチのみ更新、本番未変更。単体テスト追加、実行・ビルド・実機未確認。

## MVPテスト版（2026-12-01）
初期10部屋・各CPU10票、未投票初期部屋をID順に選択。既存DBを保持。11回目以降の再投票・部屋別ルールは未実装。簡易観察画面はCPUの仕草と人間の色表明・承認済みコメントを表示、実票を公開しない。コメントは既存 opinions.hidden=1 で保存し、公開APIでは本文を空にする。D1で hidden=0 にすると承認、1に戻すと本文非公開。色のみの投稿は空白を保存。通報は既存 reports に保存。同一Origin、匿名認証、回数制限、SQLバインド、DOM textContent。テスト認証必須の自分の票リセットを追加。既存人物画像・会話演出、賛否、再プレイ、攻撃テスト、本番設定は未完了。ビルド・実機未確認。

## CPU表明の多様化（2026-12-01）
初期CPUの約75%が表明、表明者の約20%が実票と逆の色を表明する。残りは未表明。部屋IDとCPU番号から安定した疑似乱数で理由・仕草を選ぶ。実票の減少に合わせCPUも減少。公開APIは番号・表明・本文のみ返し、実票や嘘フラグを返さない（現行の公開ソース上の決定的票生成は推測可能なため、公開前に秘密シード等を検討）。人間の投稿を先に表示しCPUを明記、テキストはtextContentで表示。テスト追加、実行・デプロイ未確認。

## オンライン投票コメント復旧
投票確認画面に任意50文字の意見欄を追加。投票と承認待ちコメントをD1 batchで原子的に保存し、再送ではコメントを重複作成しない。投票コメントには色表明を付けず、承認前は公開APIから行ごと除外。承認後は意見として表示し、実投票色を公開しない。既存の独立した色表明は維持。ビルド・実機・D1統合検証は未実施。

## オンライン人物表示の復旧
CPUに安定した年代・性別・画像選択用seed・仕草を付与。既存portraitForとportrait-lineを再利用。人間の投稿は登録済み任意プロフィールのみ表示し、未指定は不明扱い。実票・嘘フラグ・未承認本文は返さない。DOM textContentと既存の画像アセットのみ使用。既存DB変更不要。CPU発言分布は維持。単体テストの期待フィールド更新、ビルド・実機未確認。

## 本番D1接続準備（未公開）
本番用 red-and-blue-prod の作成を利用者確認。wrangler.jsonc に独立DB binding と Worker entrypoint を設定。ONLINE_ENABLED=false、本番ビルドのオンラインUI無効を維持。main 未マージ。初期SQL、RATE_LIMIT_SALT secret、本番デプロイ、攻撃テストは未実施。テストDBは変更しない。

## オンラインMVP公開（2026-12-01）
本番D1の8テーブル・本番Workerデプロイ・healthのdatabase=true/sessionConfigured=trueを利用者画面で確認。公開ビルドのサーバー接続とCSP connect-src selfを有効化し、デバッグ・fixture無効を維持。本番オンラインフラグをtrueに設定、Secret欠落時はAPI停止、本番debug APIは認証前に404。CPU票は既存の決定的生成方式を維持（公開ソースから推測可能）。11回目以降の再入室は未実装。コメントの承認はD1で管理。公開前レビューではバインドSQL、承認待ち本文除外、textContentを確認。ブラウザXSS・D1統合・本番回帰は未実施。緊急時は本番WorkerのONLINE_ENABLED=falseに戻す（再デプロイ時はwrangler設定も戻す）。

## オンライン発言表示の簡素化
オンライン観察カードの仕草・状況描写を非表示にし、未表明CPUの地の文も発言に差し替えた。顔写真・年代・性別・色表明・発言・承認制・投票処理・キャンペーン側の演出は維持。乱数消費・プロフィール・票分布は変更しない。テスト追加、実行・デプロイ未確認。

## 少人数オンラインCPUの表明率
現行の初期補完CPU（最大10人）について表明数を floor(CPU人数/2)、嘘の表明数を round(表明数×0.2) に制限。10 CPUなら正直4・嘘1・未表明5。人間の自主表明は制限しない。未投票人間を含め表示人数が11人以上になっても初期補完CPUには同じ上限を適用。CPU削減時に表明割当が再計算されるが、実票とプロフィールは維持。将来の大人数CPUモードは対象外。単体テスト追加、実行・デプロイ未確認。
