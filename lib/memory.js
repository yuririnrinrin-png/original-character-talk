const { loadMemory, saveMemory } = require('./store');
const { formatWishlistText } = require('./wishlist');

const KEEP_RECENT = 20;
const SUMMARY_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-flash-latest'
];

function formatMemoryText(memory) {
  const lines = [];
  if (memory.summary) {
    lines.push('まとめ:');
    lines.push(memory.summary);
  }
  const recent = (memory.recent || []).filter((turn) => turn && turn.text);
  if (recent.length) {
    lines.push('直近のやりとり:');
    for (const turn of recent) {
      lines.push(`${turn.role === 'model' ? 'ユリ' : '相手'}: ${turn.text}`);
    }
  }
  const wishlistText = formatWishlistText(memory.wishlist);
  if (wishlistText) lines.push(wishlistText);
  return lines.join('\n').trim();
}

function toHistoryTurns(memory) {
  const turns = [];
  if (memory.summary) {
    turns.push({
      role: 'user',
      text: `（これまでの会話のまとめ。読み上げないで、覚えている前提で話して）\n${memory.summary}`
    });
    turns.push({ role: 'model', text: 'はい、覚えています。' });
  }
  const wishlistText = formatWishlistText(memory.wishlist);
  if (wishlistText) {
    turns.push({
      role: 'user',
      text: `（これまでの欲しいものリスト。読み上げないで、覚えている前提で話して。品番は声に出さない）\n${wishlistText}`
    });
    turns.push({ role: 'model', text: 'はい、リストも覚えています。' });
  }
  for (const turn of memory.recent || []) {
    const text = String(turn.text || '').trim();
    if (!text) continue;
    turns.push({
      role: turn.role === 'model' ? 'model' : 'user',
      text
    });
  }
  while (turns.length > 0 && turns[0].role !== 'user') turns.shift();
  if (!turns.length) return [];
  turns.unshift(
    { role: 'user', text: '（ここから、前回までの会話の記録です）' },
    { role: 'model', text: 'はい。' }
  );
  turns.push(
    { role: 'user', text: '（ここまでが前回までの会話です。ここから新しい会話が始まります）' },
    { role: 'model', text: 'はい、前回の話も覚えています。' }
  );
  return turns;
}

async function summarizeWithGemini(apiKey, previous, turns) {
  const lines = turns.map((turn) => `${turn.role === 'user' ? '利用者' : 'ユリ'}: ${turn.text}`).join('\n');
  const prompt = [
    '次の会話を、あとで続きを話すための覚え書きにまとめてください。',
    '箇条書きで8行・400文字以内。相手について分かったこと、話した用件、好み、決まったことを優先する。',
    'これまでのまとめがあれば、それも含めて1つに書き直す。会話に無いことは書かない。',
    previous ? `\n# これまでのまとめ\n${previous}` : '',
    `\n# 新しい会話\n${lines}`
  ].join('\n');

  let lastError = null;
  for (const model of SUMMARY_MODELS) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      }
    );
    const data = await response.json().catch(() => ({}));
    const text = data?.candidates?.[0]?.content?.parts?.map((part) => part.text).join('').trim();
    if (response.ok && text) return text;
    lastError = data?.error?.message || `要約に失敗しました（${model}）`;
  }
  throw new Error(lastError || '要約に失敗しました');
}

async function saveTurns(apiKey, turns) {
  const memory = await loadMemory();
  const fresh = (turns || [])
    .map((turn) => ({
      role: turn.role === 'model' ? 'model' : 'user',
      text: String(turn.text || '').trim(),
      at: turn.at || new Date().toISOString()
    }))
    .filter((turn) => turn.text);
  if (!fresh.length) {
    return { saved: 0, summarized: false, summary: memory.summary };
  }

  const recent = [...(memory.recent || []), ...fresh].slice(-KEEP_RECENT);
  let summary = memory.summary;
  let summarized = false;
  if (apiKey) {
    try {
      summary = await summarizeWithGemini(apiKey, memory.summary, fresh);
      summarized = true;
    } catch (err) {
      console.error('要約に失敗:', err.message);
    }
  }
  await saveMemory({ ...memory, summary, recent });
  return { saved: fresh.length, summarized, summary };
}

async function loadTalkMemory() {
  const memory = await loadMemory();
  const history = toHistoryTurns(memory);
  return {
    memory,
    history,
    memoryText: formatMemoryText(memory),
    hasHistory: history.length > 0
  };
}

module.exports = {
  loadMemory,
  toHistoryTurns,
  formatMemoryText,
  saveTurns,
  loadTalkMemory
};
