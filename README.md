# Yuri キャラクタートーク

マイクに話しかけると、Yuri が声で返事をします。口とポーズも動きます。

## セットアップ（自分のパソコン）

1. `.env.local` に `GEMINI_API_KEY=` の後ろへ APIキーを書く
2. このフォルダで:

```bash
npm install
npm start
```

3. ブラウザで http://localhost:3000 を開く

## 使い方

- 「話しかけ始める」を押して、マイクを許可する
- Yuri に話しかける
- `character.md` を直したら、ブラウザを再読み込みしてから、もう一度「話しかけ始める」
- 「終了」を押すと、今回の会話を短くまとめて覚える。次に話しかけ始めると、その続きから話せる

## 設計とシーケンス図

足す機能の方針と、声・カード・道具の順番は [docs/設計とシーケンス図.md](docs/設計とシーケンス図.md) にあります。シーケンス図は、誰が・どの順で・何を頼むかを上から下へ書いた図です。

## インターネットに公開する（Vercel）

ページと絵は Vercel から配り、会話そのものはブラウザから Google の Gemini へつなぎます。APIキーはブラウザに出しません。

公開すると、開いた人の会話ぶん、あなたの Gemini の利用料がかかります。Google AI Studio で利用上限をつけておくと安心です。

1. [Vercel](https://vercel.com) にログインする
2. この GitHub リポジトリを Import する
3. Environment Variables に `GEMINI_API_KEY` を追加する（値は `.env.local` と同じ。画面や GitHub には書かない）
4. Deploy

コマンドで出す場合:

```bash
npx vercel login
npx vercel env add GEMINI_API_KEY
npx vercel --prod
```
