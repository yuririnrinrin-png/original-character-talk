require('dotenv').config({ path: '.env.local' });
const { LIVE_MODELS, buildSetup } = require('../lib/gemini-live');
const { loadTalkMemory } = require('../lib/memory');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'GET だけ使えます' });
    return;
  }

  const model = req.query.model || LIVE_MODELS[0];
  try {
    const talkMemory = await loadTalkMemory();
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(
      buildSetup(model, {
        hasHistory: talkMemory.hasHistory,
        memoryText: talkMemory.memoryText
      })
    );
  } catch (err) {
    res.status(500).json({ error: err.message || '会話の準備に失敗しました' });
  }
};
