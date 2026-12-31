const { loadMemory } = require('./store');
const { pushText, lineConfigured } = require('./line');
const { searchProducts } = require('./catalog');

function wishlistText(items) {
  if (!items.length) return '欲しいものリストはまだ空です。';
  return items
    .map((item, i) => {
      const name = typeof item === 'string' ? item : item?.name || item?.id || '';
      return name ? `${i + 1}. ${name}` : '';
    })
    .filter(Boolean)
    .join('\n');
}

function formatTurns(turns) {
  return (turns || [])
    .map((turn) => {
      const text = String(turn?.text || '').trim();
      if (!text) return '';
      return `${turn.role === 'model' ? 'ユリ' : '相手'}: ${text}`;
    })
    .filter(Boolean)
    .join('\n');
}

function summaryMessage(memory, turns) {
  const parts = ['ユリとの会話の要約'];
  if (memory.summary) parts.push(memory.summary);
  const current = formatTurns(turns);
  if (current) {
    parts.push('今回の会話');
    parts.push(current);
  } else if (!memory.summary) {
    const recent = formatTurns(memory.recent);
    if (recent) {
      parts.push('直近のやりとり');
      parts.push(recent);
    }
  }
  if (parts.length === 1) return null;
  return parts.join('\n');
}

async function sendLine(args = {}, options = {}) {
  const kind = args.kind === 'wishlist' ? 'wishlist' : 'summary';
  const memory = await loadMemory();
  let text;
  if (kind === 'wishlist') {
    const items = memory.wishlist || [];
    if (!items.length) {
      return { ok: false, result: { error: '欲しいものリストが空です。' } };
    }
    text = `ユリとの会話メモ\n欲しいものリスト\n${wishlistText(items)}`;
  } else {
    text = summaryMessage(memory, options.turns);
    if (!text) {
      return { ok: false, result: { error: 'まだ要約がありません。少し話してから、もう一度送ってください。' } };
    }
  }
  if (!lineConfigured()) {
    return { ok: false, result: { error: 'LINE の設定がまだです。' } };
  }
  await pushText(text);
  return { ok: true, result: { sent: true, kind } };
}

async function runTool(name, args = {}, options = {}) {
  if (name === 'send_line') return sendLine(args, options);
  if (name === 'search_products') return { ok: true, result: searchProducts(args) };
  return { ok: false, result: { error: `知らない道具です: ${name}` } };
}

module.exports = { runTool };
