require('dotenv').config({ path: '.env.local' });
const { runTool } = require('../lib/tools');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST だけ使えます' });
    return;
  }
  try {
    const name = String(req.body?.name || '');
    const args = req.body?.args && typeof req.body.args === 'object' ? req.body.args : {};
    const turns = Array.isArray(req.body?.turns) ? req.body.turns : [];
    const out = await runTool(name, args, { turns });
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(out);
  } catch (err) {
    res.status(500).json({ ok: false, result: { error: err.message || '道具の実行に失敗しました' } });
  }
};
