require('dotenv').config({ path: '.env.local' });
const { mintTalkToken } = require('../lib/gemini-live');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'GET だけ使えます' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'GEMINI_API_KEY が設定されていません' });
    return;
  }

  try {
    const data = await mintTalkToken(apiKey);
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({
      error: err.message || '一時トークンの取得に失敗しました',
      detail: err.detail
    });
  }
};
