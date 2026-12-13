require('dotenv').config({ path: '.env.local' });
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

const LIVE_MODELS = [
  'models/gemini-4-live',
  'models/gemini-3.1-flash-live-preview',
  'models/gemini-2.0-flash-live-001'
];

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/images', express.static(path.join(__dirname, 'images')));

function loadCharacterPrompt() {
  const character = fs.readFileSync(path.join(__dirname, 'character.md'), 'utf8');
  return `${character}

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
set_pose は、声に出す直前に1回だけ呼び、そのあと返事を1回だけ話してください。
set_pose のあとに、同じセリフをもう一度言い直さないでください。
自分の名前を声に出すときは、必ずひらがなで「ユリ」と言ってください。「ユーリ」や英語読みの Yuri は禁止です。
ブランド名を声に出すときは、必ずカタカナで「ティアーモ」と言ってください。英語の Ti amo や「ティー・アモ」は禁止です。`;
}

function buildSetup(model) {
  return {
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
      parts: [{ text: loadCharacterPrompt() }]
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
          }
        ]
      }
    ],
    inputAudioTranscription: {},
    outputAudioTranscription: {}
  };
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

app.get('/api/token', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY が設定されていません' });
  }

  let lastError = null;
  for (const model of LIVE_MODELS) {
    try {
      const setup = buildSetup(model);
      const { token, setupLocked } = await createEphemeralToken(apiKey, setup);
      return res.json({ token, model, setupLocked });
    } catch (err) {
      lastError = err;
      console.error('一時トークンの取得に失敗:', model, err?.error?.message || err?.message || err);
    }
  }

  res.status(500).json({
    error: '一時トークンの取得に失敗しました。APIキーの権限や Live API の利用可否を確認してください。',
    detail: lastError?.error?.message || lastError?.message || lastError
  });
});

app.get('/character.md', (req, res) => {
  const content = fs.readFileSync(path.join(__dirname, 'character.md'), 'utf8');
  res.type('text/plain').send(content);
});

app.get('/api/setup', (req, res) => {
  const model = req.query.model || LIVE_MODELS[0];
  res.json(buildSetup(model));
});

app.listen(PORT, () => {
  console.log(`Yuri キャラクタートーク http://localhost:${PORT}`);
});
