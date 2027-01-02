const { loadMemory } = require('./store');
const { pushText, pushMessages, lineConfigured } = require('./line');
const { searchProducts, suggestSet } = require('./catalog');
const { addWishlist, removeWishlist, clearWishlist, listWishlist, formatWishlistLines, wishlistMessages } = require('./wishlist');

function wishlistText(items) {
  const lines = formatWishlistLines(items);
  if (!lines.length) return '欲しいものリストはまだ空です。';
  return lines.join('\n');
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
    if (!lineConfigured()) {
      return { ok: false, result: { error: 'LINE の設定がまだです。' } };
    }
    const messages = wishlistMessages(items);
    try {
      await pushMessages(messages);
    } catch (err) {
      await pushText(`ユリとの会話メモ\n欲しいものリスト\n${wishlistText(items)}`);
      return { ok: true, result: { sent: true, kind, cards: false, note: err.message } };
    }
    return { ok: true, result: { sent: true, kind, cards: messages.length > 1 } };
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
  if (name === 'suggest_set') return { ok: true, result: suggestSet(args) };
  if (name === 'add_wishlist') return addWishlist(args);
  if (name === 'remove_wishlist') return removeWishlist(args);
  if (name === 'clear_wishlist') return clearWishlist();
  if (name === 'list_wishlist') return listWishlist();
  return { ok: false, result: { error: `知らない道具です: ${name}` } };
}

module.exports = { runTool };
