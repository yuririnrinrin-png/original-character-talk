require('dotenv').config({ path: '.env.local' });
const { LIVE_MODELS, buildSetup } = require('../lib/gemini-live');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'GET だけ使えます' });
    return;
  }

  const model = req.query.model || LIVE_MODELS[0];
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(buildSetup(model));
};
