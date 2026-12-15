require('dotenv').config({ path: '.env.local' });
const express = require('express');
const path = require('path');
const fs = require('fs');
const { LIVE_MODELS, buildSetup, mintTalkToken } = require('./lib/gemini-live');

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
    const data = await mintTalkToken(apiKey);
    res.setHeader('Cache-Control', 'no-store');
    res.json(data);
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

app.get('/api/setup', (req, res) => {
  const model = req.query.model || LIVE_MODELS[0];
  res.setHeader('Cache-Control', 'no-store');
  res.json(buildSetup(model));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Yuri キャラクタートーク http://localhost:${PORT}`);
  });
}

module.exports = app;
