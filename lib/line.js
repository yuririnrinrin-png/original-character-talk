function lineConfigured() {
  return Boolean(process.env.LINE_CHANNEL_ACCESS_TOKEN && process.env.LINE_DESTINATION_USER_ID);
}

async function pushMessages(messages) {
  const list = (messages || []).filter(Boolean);
  if (!list.length) throw new Error('送る文章が空です');
  if (!lineConfigured()) {
    throw new Error('LINE の設定がまだです');
  }

  const response = await fetch('https://api.line.me/v2/bot/message/push', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.LINE_CHANNEL_ACCESS_TOKEN}`
    },
    body: JSON.stringify({
      to: process.env.LINE_DESTINATION_USER_ID,
      messages: list.slice(0, 5)
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || `LINE への送信に失敗しました（${response.status}）`);
  }
  return { sent: true, count: Math.min(list.length, 5) };
}

async function pushText(text) {
  const message = String(text || '').trim();
  if (!message) throw new Error('送る文章が空です');
  const clipped = message.length > 4900 ? `${message.slice(0, 4897)}...` : message;
  return pushMessages([{ type: 'text', text: clipped }]);
}

module.exports = {
  lineConfigured,
  pushText,
  pushMessages
};
