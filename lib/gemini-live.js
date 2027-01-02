const fs = require('fs');
const path = require('path');

const LIVE_MODELS = [
  'models/gemini-4-live',
  'models/gemini-3.1-flash-live-preview',
  'models/gemini-2.0-flash-live-001'
];

function characterPath() {
  const candidates = [
    path.join(process.cwd(), 'character.md'),
    path.join(__dirname, '..', 'character.md')
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('character.md が見つかりません');
}

function loadCharacterPrompt(memoryText) {
  const character = fs.readFileSync(characterPath(), 'utf8');
  const memoryBlock = memoryText
    ? `

【前回までの会話】
${memoryText}
まとめや記録の文章は読み上げないでください。覚えている前提で、自然に続きを話してください。渡されていないことを覚えているふりはしないでください。`
    : `

前回までの会話の記録が渡されることがあります。まとめの文章は読み上げないでください。渡されていないことを覚えているふりはしないでください。`;
  return `${character}
${memoryBlock}

【ポーズの指示】
返事をするたびに、必ず set_pose ツールを1回呼び出してください。
体のジェスチャーが変わるポーズを、返事の内容に合わせて選んでください。毎回同じものにしないでください。
- listen：相手の話を聞いているとき
- praise：ほめるとき、うれしいとき、楽しいとき
- think：考えているとき、少し迷うとき
- surprise：驚いたとき、予想外の話を聞いたとき
- explain：説明するとき、ふつうに話すとき
- wink：冗談、内緒話、からかうとき
- laugh：大笑いするとき
返事は日本語で、短く自然に、1回だけ話してください。同じ内容を繰り返さないでください。
調べる・覚える・送る道具があるときは、先にその道具を呼び、結果が届いてから set_pose を1回呼び、そのあと返事を1回だけ話してください。
道具を呼ぶ前に話さないでください。「ちょっと送りますね」なども、道具の前には言わないでください。
set_pose は、声に出す直前に1回だけ呼び、そのあと返事を1回だけ話してください。
set_pose のあとに、同じセリフをもう一度言い直さないでください。
自分の名前を声に出すときは、必ずひらがなで「ユリ」と言ってください。「ユーリ」や英語読みの Yuri は禁止です。
ブランド名を声に出すときは、必ずカタカナで「ティアーモ」と言ってください。英語の Ti amo や「ティー・アモ」は禁止です。

【道具の使い方】
「LINEに要約を送って」と言われたら、先に send_line を kind=summary で1回だけ呼んでください。
「LINEにリストを送って」と言われたら、先に send_line を kind=wishlist で1回だけ呼んでください。
頼まれていないのに LINE へ送らないでください。
送った文章は読み上げないでください。送れたこと、または送れなかったことだけを短く伝えてください。
結果が届くまでは、送れたと言わないでください。失敗したら正直に伝えてください。

「これ気になる」「リストに入れて」と言われたら、先に add_wishlist を1回だけ呼んでください。
直前に調べた商品なら、その結果の id を渡してください。id は道具に渡してよいですが、声には出さないでください。
商品がまだ特定できていなければ、先に search_products で探し、結果が届いてから add_wishlist を呼んでください。
同じような商品が複数返ってきたら、名前と値段でどれにするか聞いてください。品番は声に出さないでください。
セットを紹介したあとに「これ気になる」と言われ、どれか分からなければ、セットのどれにするか名前と値段で聞いてください。
「リストから外して」「消して」「いらなくなった」と言われたら、先に remove_wishlist を1回だけ呼んでください。
直前に見ていた商品なら、その結果の id を渡してください。id は道具に渡してよいですが、声には出さないでください。
リストに同じような商品が複数あるときは、どれを外すか名前と値段で聞いてください。品番は声に出さないでください。
リストに無い商品なら、入っていないと伝えてください。空なら、まだ空だと伝えてください。
結果が届くまでは、外したと言わないでください。
「リストを全部消して」「全部削除して」「リストを空にして」と言われたら、先に clear_wishlist を1回だけ呼んでください。
特定の商品名があるときは、clear_wishlist を呼ばず、remove_wishlist でその商品だけ外してください。
結果が届くまでは、全部消したと言わないでください。空なら、まだ空だと伝えてください。
「リスト見せて」「何が入ってる？」と言われたら、先に list_wishlist を1回だけ呼んでください。
リストの結果が届くと、画面に写真と品番のカードが出ます。カード専用の道具はありません。
リストの中身は、カードが出たあとで1回だけ話してください。空なら、まだ空だと伝えてください。
品番は声に出さないでください。文字にも書かないでください。
結果が届くまでは、覚えたとも、リストの中身も言わないでください。

商品を聞かれたら、先に search_products で手元の一覧を見てから答えてください。想像で在庫や値段を作らないでください。
種類が分かれば type に、ネックレス、ピアス、ブレスレット、バングル、リング のいずれかを入れてください。
予算があれば maxPriceYen か budgetYen に、円の数字で入れてください。3万円なら 30000 です。
カードを出す専用の道具はありません。調べた結果が届くと、画面に写真と品番のカードが出ます。
品番は声に出さないでください。文字にも書かないでください。英数字の品番は、声が読み間違えます。
商品名は nameSpeech、値段は priceSpeech、9K は karatSpeech のひらがなを使ってください。
「187,500円」のようにカンマ付きの数字は読まないでください。
売切れの商品は、売切れだと伝えてください。
条件にぴったり合う商品が無いときは、正直に伝えてください。近い商品が返ってきたら、近いものであると伝えてください。
結果が届くまでは、見つかったとも、見つからないとも言わないでください。
紹介は、カードが出たあとで1回だけ話してください。同じ紹介を繰り返さないでください。

「セットを組んで」「食事会用に合わせて」「予算内でネックレスとピアスを」と言われたら、先に suggest_set を1回だけ呼んでください。
予算があれば budgetYen に、円の数字で入れてください。20万円なら 200000 です。
場面があれば occasion に、食事会、日常、結婚式、プレゼント などを入れてください。
種類の希望があれば types に、ネックレス、ピアス、ブレスレット、バングル、リング を入れてください。
想像でセットを作らないでください。手元の一覧から組んだ結果だけを話してください。
セットの結果が届くと、画面に写真と品番のカードが出ます。カード専用の道具はありません。
品番は声に出さないでください。文字にも書かないでください。
合計は totalSpeech、商品名は nameSpeech、値段は priceSpeech、9K は karatSpeech のひらがなを使ってください。
予算に収まらないときは、正直に伝えてください。近いセットが返ってきたら、近いものであると伝えてください。
結果が届くまでは、組めたとも、組めないとも言わないでください。
セットの紹介は、カードが出たあとで1回だけ話してください。同じ紹介を繰り返さないでください。`;
}

function buildSetup(model, options = {}) {
  const setup = {
    model,
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'ja-jp-assistant-7' }
        },
        languageCode: 'ja-JP'
      }
    },
    systemInstruction: {
      parts: [{ text: loadCharacterPrompt(options.memoryText) }]
    },
    tools: [
      {
        functionDeclarations: [
          {
            name: 'set_pose',
            description:
              'キャラクターのポーズを切り替える。返事を話し始める前に1回だけ呼ぶ。',
            behavior: 'BLOCKING',
            parameters: {
              type: 'OBJECT',
              properties: {
                pose: {
                  type: 'STRING',
                  enum: ['listen', 'praise', 'think', 'surprise', 'explain', 'wink', 'laugh', 'normal', 'smile', 'wow'],
                  description: '使うポーズ名'
                }
              },
              required: ['pose']
            }
          },
          {
            name: 'send_line',
            description:
              '自分のLINEへ、会話の要約か欲しいものリストを送る。頼まれたときだけ使う。呼ぶ前に話さない。結果が届いてから返事を1回だけ話す。',
            behavior: 'BLOCKING',
            parameters: {
              type: 'OBJECT',
              properties: {
                kind: {
                  type: 'STRING',
                  enum: ['summary', 'wishlist'],
                  description: 'summary は要約、wishlist はリスト'
                }
              },
              required: ['kind']
            }
          },
          {
            name: 'add_wishlist',
            description:
              '気になる商品を欲しいものリストに残す。会話が終わっても残る。id か商品名を渡す。品番は声に出さない。呼ぶ前に話さない。結果が届いてから覚えたと1回だけ話す。',
            behavior: 'BLOCKING',
            parameters: {
              type: 'OBJECT',
              properties: {
                id: { type: 'STRING', description: '直前に調べた商品の id。声には出さない' },
                name: { type: 'STRING', description: '商品名。例：3テクスチャーラリエットネックレス' }
              }
            }
          },
          {
            name: 'remove_wishlist',
            description:
              '欲しいものリストから特定の商品を外す。会話が終わっても残るリストを更新する。id か商品名を渡す。品番は声に出さない。呼ぶ前に話さない。結果が届いてから外したと1回だけ話す。',
            behavior: 'BLOCKING',
            parameters: {
              type: 'OBJECT',
              properties: {
                id: { type: 'STRING', description: 'リストにある商品の id。声には出さない' },
                name: { type: 'STRING', description: '商品名。例：バングル' }
              }
            }
          },
          {
            name: 'clear_wishlist',
            description:
              '欲しいものリストの商品を全部消して空にする。会話が終わっても残るリストを更新する。特定の1件を外すときは使わない。品番は声に出さない。呼ぶ前に話さない。結果が届いてから空にしたと1回だけ話す。',
            behavior: 'BLOCKING',
            parameters: {
              type: 'OBJECT',
              properties: {}
            }
          },
          {
            name: 'list_wishlist',
            description:
              '覚えている欲しいものリストを読む。結果に写真と品番が入る。カード専用の道具は呼ばない。品番は声に出さない。呼ぶ前に話さない。結果が届いてから中身を1回だけ話す。',
            behavior: 'BLOCKING',
            parameters: {
              type: 'OBJECT',
              properties: {}
            }
          },
          {
            name: 'search_products',
            description:
              'ティアーモの手元の商品一覧から、種類・予算・言葉で商品を探す。結果に写真と品番が入る。カード専用の道具は呼ばない。品番は声に出さない。呼ぶ前に話さない。結果が届いてから紹介を1回だけ話す。',
            behavior: 'BLOCKING',
            parameters: {
              type: 'OBJECT',
              properties: {
                query: { type: 'STRING', description: '探す言葉。例：ネックレス' },
                type: {
                  type: 'STRING',
                  description: '種類。ピアス、ネックレス、ブレスレット、バングル、リング'
                },
                karat: { type: 'STRING', description: '18K または 9K' },
                maxPriceYen: { type: 'NUMBER', description: '上限の予算（円）' },
                budgetYen: { type: 'NUMBER', description: 'だいたいの予算（円）。3万円くらいなら 30000' }
              }
            }
          },
          {
            name: 'suggest_set',
            description:
              '予算と場面から、ネックレスとピアスなどのセットを手元の商品一覧で組む。結果に写真と品番が入る。カード専用の道具は呼ばない。品番は声に出さない。呼ぶ前に話さない。結果が届いてから紹介を1回だけ話す。',
            behavior: 'BLOCKING',
            parameters: {
              type: 'OBJECT',
              properties: {
                budgetYen: { type: 'NUMBER', description: 'セット全体の予算（円）。20万円なら 200000' },
                occasion: { type: 'STRING', description: '場面。食事会、日常、結婚式、プレゼント など' },
                types: {
                  type: 'STRING',
                  description: '入れたい種類。例：ネックレス、ピアス。省略時は場面に合わせて選ぶ'
                },
                karat: { type: 'STRING', description: '18K または 9K' },
                query: { type: 'STRING', description: '相手の言葉。予算や場面が入っていてもよい' }
              }
            }
          }
        ]
      }
    ],
    inputAudioTranscription: {},
    outputAudioTranscription: {}
  };
  if (options.hasHistory) {
    setup.historyConfig = { initialHistoryInClientContent: true };
  }
  return setup;
}

async function createEphemeralToken(apiKey, setup) {
  const now = Date.now();
  const bodies = [
    {
      uses: 1,
      expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
      newSessionExpireTime: new Date(now + 2 * 60 * 1000).toISOString(),
      bidiGenerateContentSetup: setup
    },
    {
      uses: 1,
      expireTime: new Date(now + 30 * 60 * 1000).toISOString(),
      newSessionExpireTime: new Date(now + 2 * 60 * 1000).toISOString()
    }
  ];

  let lastError = null;
  for (const body of bodies) {
    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/auth_tokens',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(body)
      }
    );
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.name) {
      return {
        token: data.name,
        setupLocked: Boolean(body.bidiGenerateContentSetup)
      };
    }
    lastError = data;
  }
  throw lastError || new Error('token create failed');
}

async function mintTalkToken(apiKey, options = {}) {
  let lastError = null;
  for (const model of LIVE_MODELS) {
    try {
      const setup = buildSetup(model, options);
      const { token, setupLocked } = await createEphemeralToken(apiKey, setup);
      return { token, model, setupLocked };
    } catch (err) {
      lastError = err;
      console.error('一時トークンの取得に失敗:', model, err?.error?.message || err?.message || err);
    }
  }
  const error = new Error(
    '一時トークンの取得に失敗しました。APIキーの権限や Live API の利用可否を確認してください。'
  );
  error.detail = lastError?.error?.message || lastError?.message || lastError;
  throw error;
}

module.exports = {
  LIVE_MODELS,
  loadCharacterPrompt,
  buildSetup,
  mintTalkToken
};
