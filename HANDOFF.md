# HANDOFF — ユリ キャラクタートーク課題

学校課題。本人はユリ（ジュエリーの買い付け担当、ティアーモ）。新しいチャットではこのファイルを `@` で付けて続ける。会話の全文は付けない。

## 公開中の URL

- トークアプリ（ログインなし）: https://yuri-character-talk.vercel.app
- 発表スライド（ログインなし）: https://surprise-pages-ten-kappa.vercel.app/public/decks/yuri-character-talk-2
- GitHub: https://github.com/yuririnrinrin-png/original-character-talk

ローカル起動: `.env.local` に `GEMINI_API_KEY` がある前提で `npm start` → http://localhost:3000

## いまの正しい状態

- 1枚目タイトル: **イタリアンジュエリーのバイヤー、ユリ。**
- 声は Gemini Live（`ja-jp-assistant-7`）。ElevenLabs は使わない。戻さない。
- 名前は声で「ユリ」。ブランドは「ティアーモ」。ユーリ／ティー・アモは禁止。
- アプリは Vercel 公開済み。キーは Vercel の環境変数のみ。GitHub や画面に出さない。
- Gemini は無料枠のまま。使いすぎると会話が止まるだけで、課金はされない（課金をオンにするまで）。
- 公開スラッグ `decks/yuri-character-talk` は削除済みで再作成不可。使うのは **`decks/yuri-character-talk-2`**。

## 触るファイル

| 用途 | 場所 |
|---|---|
| 性格・口調 | `character.md` |
| ローカルサーバー | `server.js` / `lib/gemini-live.js` |
| Vercel の入場券 API | `api/token.js` `api/setup.js` `vercel.json` |
| トーク画面 | `public/index.html` と `public/images/` |
| スライド原本 | `decks/yuri-character-talk/index.html` |

スライド投稿は Surprise Pages（`C:\Users\yurir\pages-course\surprise-pages`）。手順は `explain-deck` の `手引き.md`。既存更新は先に `read --slug decks/yuri-character-talk-2 --public`、比較した `versionId` を `--base-version` に付け、`--public --yes-public`。動画・mp4 は既存更新で新規追加しない。`assets/` の mp4 と portrait は再アップロードしない（一時的に外す）。ユーザーが画面で直した色・文言は消さない。

## やってはいけないこと

- APIキー・`.env.local` の中身をチャットや Git に出さない
- コミット／プッシュは本人が頼んだときだけ
- スライドの文字を動画の字幕代わりに増やさない（方針: スライドの文字は出さない）
- 実演動画の取り直し・差し替えは頼まれるまでしない
- `src/templates/deck-design.html` と `deck.html` は一字も変えない
- 絵文字をスライドに使わない

## 次のチャットでの始め方

1. 同じフォルダを開く
2. 新しい Agent を作る
3. この `HANDOFF.md` を `@` で付ける（`@Past Chats` は最初は付けない）
4. 次にやってほしいことを 1 文書く
