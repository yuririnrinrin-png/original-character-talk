# HANDOFF — ユリ キャラクタートーク課題

学校課題「オリジナルキャラクタートークを作成②」。本人はユリ（ジュエリーの買い付け担当、ティアーモ）。新しいチャットではこのファイルを `@` で付けて続ける。会話の全文は付けない。

## いまの正しい状態

手元の Git と GitHub の `main` は、機能6まで入った状態。機能5（予算と場面からセットを組む）と、欲しいものリストの1件削除・全部削除も含む。公開中のトークアプリも、本人の依頼で更新済み。公開 URL は https://yuri-character-talk.vercel.app 。

第4回用の発表スライドは、手元に4枚の下書きがある。場所は `decks/yuri-character-talk-4/`。Surprise Pages にはまだ出していない。見た目の最終確認と投稿が残っている。

会話の記憶と欲しいものリストは、自分のパソコンでも公開サイトでも残す。公開サイトはログインなしなので、記憶とリストは開いた人みんなで1つを共有する。

- 声は Gemini Live（`ja-jp-assistant-7`）。ElevenLabs は使わない。戻さない。
- 名前は声で「ユリ」。ブランドは「ティアーモ」。ユーリ／ティー・アモは禁止。
- キーは `.env.local` と Vercel の環境変数のみ。GitHub や画面に出さない。
- 公開サイトの記憶用に、非公開の保存場所 `yuri-talk-memory` を作ってある。
- LINE は、課題用の公式アカウント `ユリ課題` を使う。会社のティアーモ公式アカウントは使わない。送り先は自分の LINE。鍵は `.env.local` の `LINE_CHANNEL_ACCESS_TOKEN` と `LINE_DESTINATION_USER_ID`。公開サイト用に、同じ2つを Vercel の環境変数へ入れ済み。
- 商品一覧は `data/catalog.json`。公式サイトの税込価格を手元に写したもの。会社の在庫にはつながない。
- 公開スラッグ `decks/yuri-character-talk` は削除済みで再作成不可。いま公開中の第3回スライドは **`decks/yuri-character-talk-2`**。第4回の新しいスライドは、まだ投稿していない。
- `page-out/` と `.talk-data/` は手元の作業ファイル。コミットしない。

ローカル起動: `.env.local` に `GEMINI_API_KEY` がある前提で `npm start` → http://localhost:3000

動いているサーバーは、古いコードをメモリに持っていることがある。試す前に、本人が一度止めて `npm start` し直す。こちらからプロセスは止めない。本人が止めてよいと言ったときだけ止める。

## 公開中の URL

- トークアプリ（ログインなし）: https://yuri-character-talk.vercel.app
- 第3回の発表スライド（ログインなし）: https://surprise-pages-ten-kappa.vercel.app/public/decks/yuri-character-talk-2
- 第4回の発表スライド: まだ公開していない。下書きは `decks/yuri-character-talk-4/index.html`
- GitHub: https://github.com/yuririnrinrin-png/original-character-talk

## 足した機能

設計は済んでいる。6機能は実装済み。

1. 会話を覚える。終了時に短くまとめ、次に話し始めたとき最初へ渡す。公開サイトでも残す。**実装済み。**
2. LINE に送る。会話の要約か、欲しいものリスト。頼まれたときだけ。送り先は自分の LINE。**実装済み。手元と公開サイトで送信確認済み。**
3. ティアーモの商品を、手元の商品一覧から調べる。**実装済み。カード表示も含む。**
4. 欲しいものリストを覚えて、LINE に送れる。公開サイトでも残す。**実装済み。1件削除と全部削除もある。**
5. 予算と場面から、ネックレスとピアスなどのセットを組む。**実装済み。**
6. 商品を紹介したら、品番は声に出さず、写真と品番のカードを画面に出す。前のカードも会話に残す。**実装済み。**

守ること:

- 予定を読む機能と Slack は入れない。
- 会社の LINE や会社の在庫にはつながない。
- 商品調べとセット提案は、同じ商品一覧を使う。
- 1つの質問に対する声の返事は1回。カードを出したあとに、同じ紹介をもう一度話さない。
- 道具を使う返事でも、声は最後に1回。調べているあいだは画面表示だけにして、先に話さない。
- カード専用の道具は置かない。
- 吹き出しの値段は数字、きゅうきんは「９金」と出す。声の読み上げはひらがなのまま。
- 戻す前のカード専用道具 `show_product` は戻さない。

## 画面録画

本人が公開中のアプリで撮り直した。長さは約40秒。

- 元ファイル: `C:\Users\yurir\src\課題\ADS pro\27-01-09 【課題】第4回\Yuri キャラクタートーク - Google Chrome 2027-01-02 14-31-57.mp4`
- スライド用: `decks/yuri-character-talk-4/assets/yuri-demo.mp4`
- 内容: セットを組み、リストに入れ、LINEへ送る。録画では「30万円以内で、お食事用のネックレスとピアスのセットを組んでリストに入れて」と頼み、続けてリストをLINEへ送っている。

LINEの画面と、タップした先のストア画面:

- `C:\Users\yurir\src\課題\ADS pro\27-01-09 【課題】第4回\line.png`
- `C:\Users\yurir\src\課題\ADS pro\27-01-09 【課題】第4回\Ti amo.png`
- スライド用に切り出したもの: `decks/yuri-character-talk-4/assets/line-list.png` と `store-page.png`

## スライドの途中状態

4枚の下書きまである。Surprise Pages への投稿、全枚の見た目確認、投稿後の確認はまだ。

1. 今回足したこと。公開中のトーク URL つき。
2. 画面録画。約40秒の動画。
3. 返事の順番。道具とカードを先に済ませ、声は最後に1回。シーケンスの流れ図。
4. LINEから買う。LINEの「商品ページを見る」を押すと、ティアーモのストアが開き、そのまま買える。

手元確認用に、`http://localhost:3011` で下書きを出していたことがある。止まっていても、原本は `decks/yuri-character-talk-4/` にある。

スライド投稿は Surprise Pages（`C:\Users\yurir\pages-course\surprise-pages`）。手順は `explain-deck` の `手引き.md`。新しいスラッグで出す。第3回の `decks/yuri-character-talk-2` は、本人が差し替えを頼むまで残す。ユーザーが画面で直した色・文言は消さない。スライドの文字は出さない方針は、第3回スライドの話。第4回の下書きには、課題の説明として短い文がある。

## 課題の進み具合

済んだこと:

- 第3回のキャラクタートークと、発表スライド
- 6機能と「返事は1回」を、シーケンス図で設計し直した
- 機能1〜6を実装し、GitHub の `main` に入れた
- 公開中のトークアプリを更新した。LINE の鍵も Vercel に入れた
- 公開アプリで、セット提案からリスト、LINE送信までの画面録画を撮った
- 第4回スライドの4枚下書きを作った。LINEからストアへ進めることも入れた

残っていること:

1. 第4回スライドの見た目を確認し、Surprise Pages に出す
2. 2分の発表準備
3. 課題提出用に、スライド URL と公開トーク URL を揃える

## 触るファイル

| 用途 | 場所 |
|---|---|
| 性格・口調 | `character.md` |
| ローカルサーバー | `server.js` / `lib/gemini-live.js` |
| 会話の記憶 | `lib/memory.js` `lib/store.js` `api/memory.js` |
| LINE 送信 | `lib/line.js` `lib/tools.js` `api/tool.js` |
| 欲しいものリスト | `lib/wishlist.js` `lib/tools.js` `lib/store.js` `lib/memory.js` |
| 商品一覧と商品調べ | `data/catalog.json` `lib/catalog.js` `lib/tools.js` |
| Vercel の入場券 API | `api/token.js` `api/setup.js` `vercel.json` |
| トーク画面 | `public/index.html` と `public/images/` |
| 第3回スライド原本 | `decks/yuri-character-talk/index.html` |
| 第4回スライド下書き | `decks/yuri-character-talk-4/index.html` |
| 設計とシーケンス図 | `docs/設計とシーケンス図.md` |

## やってはいけないこと

- APIキー・`.env.local` の中身をチャットや Git に出さない
- コミット／プッシュは本人が頼んだときだけ
- 頼まれるまで Vercel へ出さない
- 実演動画の取り直し・差し替えは頼まれるまでしない
- `src/templates/deck-design.html` と `deck.html` は一字も変えない
- 絵文字をスライドに使わない
- `page-out/` と `.talk-data/` はコミットしない

## 次のチャットでの始め方

1. 同じフォルダを開く
2. 新しい Agent を作る
3. この `HANDOFF.md` を `@` で付ける（`@Past Chats` は最初は付けない）
4. 「スライドの続きから進めて」と1文書く
