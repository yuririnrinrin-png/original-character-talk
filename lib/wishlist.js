const { loadMemory, saveMemory } = require('./store');
const { loadCatalog, itemView, displayName } = require('./catalog');

const MAX_ITEMS = 30;
const GENERIC_NAMES = new Set(['ネックレス', 'ピアス', 'ブレスレット', 'バングル', 'リング', '指輪', 'イヤリング']);

function wishlistView(item) {
  return {
    id: item.id,
    sku: item.sku || item.id,
    name: item.name,
    nameSpeech: item.nameSpeech,
    type: item.type,
    karat: item.karat || '',
    karatSpeech: item.karatSpeech || '',
    priceYen: item.priceYen,
    priceLabel: item.priceLabel,
    priceSpeech: item.priceSpeech,
    soldOut: Boolean(item.soldOut),
    stockLabel: item.stockLabel,
    imageUrl: item.imageUrl || '',
    productUrl: item.productUrl || ''
  };
}

function storedItem(raw) {
  if (!raw) return null;
  if (typeof raw === 'string') {
    return { id: '', name: raw, nameSpeech: raw };
  }
  const name = displayName(raw.name || raw.id || '');
  if (!name && !raw.id) return null;
  return {
    id: raw.id || raw.sku || '',
    sku: raw.sku || raw.id || '',
    name: name || String(raw.id || ''),
    nameSpeech: raw.nameSpeech || name,
    type: raw.type || '',
    karat: raw.karat || '',
    karatSpeech: raw.karatSpeech || '',
    priceYen: raw.priceYen,
    priceLabel: raw.priceLabel || '',
    priceSpeech: raw.priceSpeech || '',
    soldOut: Boolean(raw.soldOut),
    stockLabel: raw.stockLabel || '',
    imageUrl: raw.imageUrl || '',
    productUrl: raw.productUrl || '',
    addedAt: raw.addedAt || ''
  };
}

function normalizeWishlist(items) {
  return (items || []).map(storedItem).filter(Boolean);
}

function formatWishlistLines(items) {
  const list = normalizeWishlist(items);
  if (!list.length) return [];
  return list.map((item, i) => {
    const price = item.priceLabel ? ` ${item.priceLabel}` : '';
    return `${i + 1}. ${item.name}${price}`;
  });
}

function formatWishlistText(items) {
  const lines = formatWishlistLines(items);
  if (!lines.length) return '';
  return ['欲しいものリスト:', ...lines].join('\n');
}

function safeHttps(url) {
  const text = String(url || '').trim();
  if (!text.startsWith('https://')) return '';
  try {
    return encodeURI(text);
  } catch {
    return '';
  }
}

function wishlistBubble(item) {
  const sku = item.sku || item.id || '';
  const contents = [];
  if (sku) {
    contents.push({ type: 'text', text: `品番 ${sku}`, weight: 'bold', size: 'sm', wrap: true });
  }
  contents.push({
    type: 'text',
    text: item.name || '商品',
    size: 'sm',
    color: '#8a6a5a',
    wrap: true
  });
  if (item.priceLabel) {
    contents.push({ type: 'text', text: item.priceLabel, size: 'sm', wrap: true });
  }
  const bubble = {
    type: 'bubble',
    body: { type: 'box', layout: 'vertical', spacing: 'sm', contents }
  };
  const imageUrl = safeHttps(item.imageUrl);
  if (imageUrl) {
    bubble.hero = {
      type: 'image',
      url: imageUrl,
      size: 'full',
      aspectRatio: '1:1',
      aspectMode: 'fit',
      backgroundColor: '#FFFFFF'
    };
  }
  const productUrl = safeHttps(item.productUrl);
  if (productUrl) {
    bubble.footer = {
      type: 'box',
      layout: 'vertical',
      contents: [
        {
          type: 'button',
          style: 'link',
          height: 'sm',
          action: { type: 'uri', label: '商品ページを見る', uri: productUrl }
        }
      ]
    };
  }
  return bubble;
}

function wishlistMessages(items) {
  const list = normalizeWishlist(items);
  const bubbles = list.map(wishlistBubble);
  const carousels = [];
  for (let i = 0; i < bubbles.length; i += 12) {
    const chunk = bubbles.slice(i, i + 12);
    const names = list
      .slice(i, i + 12)
      .map((item) => item.name)
      .filter(Boolean)
      .join('、');
    carousels.push({
      type: 'flex',
      altText: (names ? `欲しいものリスト ${names}` : '欲しいものリスト').slice(0, 400),
      contents: chunk.length === 1 ? chunk[0] : { type: 'carousel', contents: chunk }
    });
  }
  return [
    { type: 'text', text: `ユリとの会話メモ\n欲しいものリスト（${list.length}件）` },
    ...carousels
  ].slice(0, 5);
}

function catalogItemById(id) {
  const q = String(id || '').trim();
  if (!q) return null;
  const upper = q.toUpperCase();
  const catalog = loadCatalog();
  return (
    catalog.items.find((item) => {
      const sku = String(item.sku || item.id || '').toUpperCase();
      return item.id === q || sku === upper;
    }) || null
  );
}

function catalogItemsByName(name) {
  const q = String(name || '').trim();
  if (!q) return [];
  const catalog = loadCatalog();
  const exact = catalog.items.filter(
    (item) => item.name === q || displayName(item.name) === q
  );
  if (exact.length) return exact;
  if (GENERIC_NAMES.has(q) || q.length < 4) return [];
  return catalog.items.filter((item) => {
    const shown = displayName(item.name);
    return shown.includes(q) || item.name.includes(q);
  });
}

function candidateViews(items) {
  return items.slice(0, 5).map((item) => {
    const view = itemView(item);
    return {
      id: view.id,
      name: view.name,
      nameSpeech: view.nameSpeech,
      priceLabel: view.priceLabel,
      priceSpeech: view.priceSpeech,
      karatSpeech: view.karatSpeech,
      soldOut: view.soldOut
    };
  });
}

function wishlistCandidateViews(items) {
  return items.slice(0, 5).map((item) => ({
    id: item.id,
    name: item.name,
    nameSpeech: item.nameSpeech,
    priceLabel: item.priceLabel,
    priceSpeech: item.priceSpeech,
    karatSpeech: item.karatSpeech,
    soldOut: item.soldOut
  }));
}

function wishlistMatchesName(item, name) {
  const q = String(name || '').trim();
  if (!q) return false;
  const shown = displayName(item.name);
  if (item.name === q || shown === q || item.id === q || item.sku === q) return true;
  if (GENERIC_NAMES.has(q)) {
    if (item.type === q) return true;
    if (q === '指輪' && item.type === 'リング') return true;
    if (q === 'イヤリング' && item.type === 'ピアス') return true;
    return shown.includes(q);
  }
  if (q.length < 2) return false;
  return shown.includes(q) || String(item.name || '').includes(q);
}

function resolveWishlistItem(list, args = {}) {
  const id = String(args.id || args.sku || '').trim();
  if (id) {
    const upper = id.toUpperCase();
    const found = list.find((item) => item.id === id || String(item.sku || '').toUpperCase() === upper);
    if (found) return { item: found };
    return { error: 'その商品は欲しいものリストにありませんでした。リストにある商品の名前で指定してください。品番は声に出さないでください。' };
  }

  const name = String(args.name || args.query || args.product || '').trim();
  if (!name) {
    return { error: 'どの商品を外すか分かりません。リストにある商品の名前を渡してください。品番は声に出さないでください。' };
  }

  const matches = list.filter((item) => wishlistMatchesName(item, name));
  if (matches.length === 1) return { item: matches[0] };
  if (matches.length > 1) {
    return {
      error: 'リストに同じような商品が複数あります。どれを外すか、名前と値段で聞いてください。品番は声に出さないでください。',
      candidates: wishlistCandidateViews(matches)
    };
  }
  return { error: 'その商品は欲しいものリストにありませんでした。' };
}

function resolveProduct(args = {}) {
  const id = String(args.id || args.sku || '').trim();
  if (id) {
    const found = catalogItemById(id);
    if (found) return { item: found };
    return { error: 'その商品は手元の一覧にありませんでした。直前に調べた商品の id か、商品名を渡してください。' };
  }

  const name = String(args.name || args.query || args.product || '').trim();
  if (!name) {
    return { error: 'どの商品か分かりません。直前に紹介した商品の id か、商品名を渡してください。品番は声に出さないでください。' };
  }

  const matches = catalogItemsByName(name);
  if (matches.length === 1) return { item: matches[0] };
  if (matches.length > 1) {
    return {
      error: '同じような商品が複数あります。どれにするか、名前と値段で聞いてください。品番は声に出さないでください。',
      candidates: candidateViews(matches)
    };
  }
  return { error: 'その商品は手元の一覧にありませんでした。先に商品を調べてから、リストに入れてください。' };
}

async function listWishlist() {
  const memory = await loadMemory();
  const items = normalizeWishlist(memory.wishlist).map(wishlistView);
  return {
    ok: true,
    result: {
      count: items.length,
      empty: items.length === 0,
      message: items.length
        ? '欲しいものリストです。品番は声に出さないでください。'
        : '欲しいものリストはまだ空です。',
      items
    }
  };
}

async function addWishlist(args = {}) {
  const resolved = resolveProduct(args);
  if (!resolved.item) {
    return {
      ok: false,
      result: {
        error: resolved.error,
        candidates: resolved.candidates || []
      }
    };
  }

  const view = itemView(resolved.item);
  const memory = await loadMemory();
  const current = normalizeWishlist(memory.wishlist);
  const already = current.find((item) => item.id && item.id === view.id);
  if (already) {
    return {
      ok: true,
      result: {
        added: false,
        already: true,
        message: 'その商品は、もう欲しいものリストに入っています。品番は声に出さないでください。',
        item: wishlistView(already),
        items: current.map(wishlistView),
        count: current.length
      }
    };
  }
  if (current.length >= MAX_ITEMS) {
    return {
      ok: false,
      result: { error: '欲しいものリストがいっぱいです。' }
    };
  }

  const nextItem = {
    ...wishlistView(view),
    sku: view.sku,
    addedAt: new Date().toISOString()
  };
  const next = [...current, nextItem];
  await saveMemory({ ...memory, wishlist: next });
  return {
    ok: true,
    result: {
      added: true,
      already: false,
      message: '欲しいものリストに残しました。品番は声に出さないでください。',
      item: wishlistView(nextItem),
      items: next.map(wishlistView),
      count: next.length
    }
  };
}

async function removeWishlist(args = {}) {
  const memory = await loadMemory();
  const current = normalizeWishlist(memory.wishlist);
  if (!current.length) {
    return {
      ok: false,
      result: { error: '欲しいものリストはまだ空です。', items: [], count: 0 }
    };
  }

  const resolved = resolveWishlistItem(current, args);
  if (!resolved.item) {
    return {
      ok: false,
      result: {
        error: resolved.error,
        candidates: resolved.candidates || [],
        items: current.map(wishlistView),
        count: current.length
      }
    };
  }

  const next = current.filter((item) => item !== resolved.item);
  await saveMemory({ ...memory, wishlist: next });
  return {
    ok: true,
    result: {
      removed: true,
      message: '欲しいものリストから外しました。品番は声に出さないでください。',
      item: wishlistView(resolved.item),
      items: next.map(wishlistView),
      count: next.length
    }
  };
}

async function clearWishlist() {
  const memory = await loadMemory();
  const current = normalizeWishlist(memory.wishlist);
  if (!current.length) {
    return {
      ok: false,
      result: { error: '欲しいものリストはまだ空です。', items: [], count: 0, cleared: false }
    };
  }

  await saveMemory({ ...memory, wishlist: [] });
  return {
    ok: true,
    result: {
      cleared: true,
      removedCount: current.length,
      message: '欲しいものリストを空にしました。品番は声に出さないでください。',
      items: [],
      count: 0
    }
  };
}

module.exports = {
  addWishlist,
  removeWishlist,
  clearWishlist,
  listWishlist,
  formatWishlistText,
  formatWishlistLines,
  normalizeWishlist,
  wishlistMessages
};
