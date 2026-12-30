require('dotenv').config({ path: '.env.local' });
const express = require('express');
const path = require('path');
const fs = require('fs');
const { LIVE_MODELS, buildSetup, mintTalkToken } = require('./lib/gemini-live');
const { loadTalkMemory, saveTurns } = require('./lib/memory');
const { runTool } = require('./lib/tools');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/token', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY が設定されていません' });
  }

  try {
    const talkMemory = await loadTalkMemory();
    const data = await mintTalkToken(apiKey, {
      hasHistory: talkMemory.hasHistory,
      memoryText: talkMemory.memoryText
    });
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ...data, history: talkMemory.history });
  } catch (err) {
    res.status(500).json({
      error: err.message || '一時トークンの取得に失敗しました',
      detail: err.detail
    });
  }
});

app.get('/character.md', (req, res) => {
  const content = fs.readFileSync(path.join(__dirname, 'character.md'), 'utf8');
  res.type('text/plain').send(content);
});

app.get('/api/setup', async (req, res) => {
  const model = req.query.model || LIVE_MODELS[0];
  try {
    const talkMemory = await loadTalkMemory();
    res.setHeader('Cache-Control', 'no-store');
    res.json(
      buildSetup(model, {
        hasHistory: talkMemory.hasHistory,
        memoryText: talkMemory.memoryText
      })
    );
  } catch (err) {
    res.status(500).json({ error: err.message || '会話の準備に失敗しました' });
  }
});

app.post('/api/tool', async (req, res) => {
  try {
    const name = String(req.body?.name || '');
    const args = req.body?.args && typeof req.body.args === 'object' ? req.body.args : {};
    const turns = Array.isArray(req.body?.turns) ? req.body.turns : [];
    const out = await runTool(name, args, { turns });
    res.setHeader('Cache-Control', 'no-store');
    res.json(out);
  } catch (err) {
    res.status(500).json({ ok: false, result: { error: err.message || '道具の実行に失敗しました' } });
  }
});

app.post('/api/memory', async (req, res) => {
  try {
    const turns = Array.isArray(req.body?.turns) ? req.body.turns : [];
    const out = await saveTurns(process.env.GEMINI_API_KEY, turns);
    res.setHeader('Cache-Control', 'no-store');
    res.json(out);
  } catch (err) {
    res.status(500).json({ error: err.message || '記憶の保存に失敗しました' });
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Yuri キャラクタートーク http://localhost:${PORT}`);
  });
}

module.exports = app;
