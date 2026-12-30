require('dotenv').config({ path: '.env.local' });
const { saveTurns } = require('../lib/memory');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST だけ使えます' });
    return;
  }
  try {
    const turns = Array.isArray(req.body?.turns) ? req.body.turns : [];
    const out = await saveTurns(process.env.GEMINI_API_KEY, turns);
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(out);
  } catch (err) {
    res.status(500).json({ error: err.message || '記憶の保存に失敗しました' });
  }
};
