const fs = require('fs');
const path = require('path');

const TYPE_ALIASES = {
  ネックレス: 'ネックレス',
  ネック: 'ネックレス',
  ペンダント: 'ネックレス',
  ピアス: 'ピアス',
  イヤリング: 'ピアス',
  ブレスレット: 'ブレスレット',
  ブレス: 'ブレスレット',
  バングル: 'バングル',
  リング: 'リング',
  指輪: 'リング'
};

function catalogPath() {
  const candidates = [
    path.join(process.cwd(), 'data', 'catalog.json'),
    path.join(__dirname, '..', 'data', 'catalog.json')
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('商品一覧が見つかりません');
}

function loadCatalog() {
  return JSON.parse(fs.readFileSync(catalogPath(), 'utf8'));
}

function yen(n) {
  return `${Number(n).toLocaleString('ja-JP')}円`;
}

const DIGITS = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];

function under10000Kana(n) {
  const value = Number(n) || 0;
  if (value <= 0) return '';
  const sen = Math.floor(value / 1000);
  const hyaku = Math.floor((value % 1000) / 100);
  const ju = Math.floor((value % 100) / 10);
  const ichi = value % 10;
  let text = '';
  if (sen === 1) text += 'せん';
  else if (sen === 3) text += 'さんぜん';
  else if (sen === 8) text += 'はっせん';
  else if (sen) text += `${DIGITS[sen]}せん`;
  if (hyaku === 1) text += 'ひゃく';
  else if (hyaku === 3) text += 'さんびゃく';
  else if (hyaku === 6) text += 'ろっぴゃく';
  else if (hyaku === 8) text += 'はっぴゃく';
  else if (hyaku) text += `${DIGITS[hyaku]}ひゃく`;
  if (ju === 1) text += 'じゅう';
  else if (ju) text += `${DIGITS[ju]}じゅう`;
  if (ichi) text += DIGITS[ichi];
  return text;
}

function yenKana(n) {
  const value = Math.round(Number(n) || 0);
  if (value === 0) return 'ゼロえん';
  const oku = Math.floor(value / 100000000);
  const man = Math.floor((value % 100000000) / 10000);
  const rest = value % 10000;
  let text = '';
  if (oku) text += `${oku === 1 ? 'いち' : under10000Kana(oku)}おく`;
  if (man) text += `${man === 1 ? 'いち' : under10000Kana(man)}まん`;
  if (rest) text += under10000Kana(rest);
  return `${text}えん`;
}

function yenSpeech(n) {
  return yenKana(n);
}

function normalizeKarat(value) {
  const text = String(value || '').toUpperCase().replace(/\s/g, '');
  if (!text) return '';
  if (text.includes('18') || text.includes('K18')) return '18K';
  if (text.includes('9') || text.includes('K9')) return '9K';
  return text;
}

function karatSpeech(karat) {
  const normalized = normalizeKarat(karat);
  if (normalized === '9K') return 'きゅうきん';
  if (normalized === '18K') return 'じゅうはちきん';
  return '';
}

function displayName(name) {
  return String(name || '')
    .replace(/[（(][A-Za-z0-9]+[）)]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function speechName(name) {
  return displayName(name)
    .replace(/K\s*9|9\s*K|Ｋ\s*９|９\s*Ｋ/gi, 'きゅうきん')
    .replace(/K\s*18|18\s*K|Ｋ\s*１８|１８\s*Ｋ/gi, 'じゅうはちきん')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function normalizeType(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  if (TYPE_ALIASES[text]) return TYPE_ALIASES[text];
  for (const [alias, type] of Object.entries(TYPE_ALIASES)) {
    if (text.includes(alias)) return type;
  }
  return text;
}

function inferTypeFromQuery(query) {
  return normalizeType(query);
}

function itemView(item) {
  return {
    id: item.id,
    sku: item.sku || item.id,
    name: displayName(item.name),
    nameSpeech: speechName(item.name),
    type: item.type,
    karat: item.karat || '',
    karatSpeech: karatSpeech(item.karat),
    priceYen: item.priceYen,
    priceLabel: `${yen(item.priceYen)}（税込）`,
    priceSpeech: `${yenSpeech(item.priceYen)}（ぜいこみ）`,
    soldOut: Boolean(item.soldOut),
    stockLabel: item.soldOut ? '売切れ' : '販売中',
    imageUrl: item.imageUrl || '',
    productUrl: item.productUrl || ''
  };
}

function leftoverQuery(query, type) {
  let text = String(query || '');
  const aliases = Object.keys(TYPE_ALIASES).sort((a, b) => b.length - a.length);
  for (const alias of aliases) {
    text = text.split(alias).join(' ');
  }
  if (type) text = text.split(type).join(' ');
  text = text
    .replace(/[？?！!。．、,]/g, ' ')
    .replace(/ある|あります|ない|見せて|見たい|教えて|ください|ほしい|欲しい|くらい|ぐらい|以内|以下|予算|税込|の|は|を|が|で|と|も/g, ' ')
    .replace(/[0-9０-９]+万?円?/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text;
}

function matchesQuery(item, query) {
  if (!query) return true;
  const hay = `${item.name} ${item.sku || ''} ${item.id || ''} ${item.type} ${item.karat}`.toUpperCase();
  const needle = query.toUpperCase();
  if (hay.includes(needle)) return true;
  return query
    .split(/\s+/)
    .filter(Boolean)
    .some((part) => hay.includes(part.toUpperCase()));
}

function sortItems(items, budgetYen) {
  return items.slice().sort((a, b) => {
    const sold = Number(a.soldOut) - Number(b.soldOut);
    if (sold) return sold;
    if (budgetYen > 0) {
      const da = Math.abs(a.priceYen - budgetYen);
      const db = Math.abs(b.priceYen - budgetYen);
      if (da !== db) return da - db;
    }
    return a.priceYen - b.priceYen;
  });
}

function filterItems(catalog, { type, karat, maxPrice, minPrice, query }) {
  return catalog.items.filter((item) => {
    if (type && item.type !== type && !String(item.name || '').includes(type)) return false;
    if (karat && normalizeKarat(item.karat) !== karat) return false;
    if (maxPrice > 0 && item.priceYen > maxPrice) return false;
    if (minPrice > 0 && item.priceYen < minPrice) return false;
    if (query && !matchesQuery(item, query)) return false;
    return true;
  });
}

function searchProducts(args = {}) {
  const catalog = loadCatalog();
  const query = String(args.query || '').trim();
  const type = normalizeType(args.type || '') || inferTypeFromQuery(query);
  const karat = args.karat ? normalizeKarat(args.karat) : '';
  const budgetYen = Number(args.budgetYen || 0);
  const maxPrice = Number(args.maxPriceYen || 0) || (budgetYen > 0 ? Math.round(budgetYen * 1.2) : 0);
  const minPrice = Number(args.minPriceYen || 0);
  const queryForMatch = leftoverQuery(query, type);

  let items = filterItems(catalog, {
    type,
    karat,
    maxPrice,
    minPrice,
    query: queryForMatch
  });
  let exactMatch = items.length > 0;

  if (!items.length && (type || karat || maxPrice || minPrice || queryForMatch)) {
    items = filterItems(catalog, {
      type,
      karat,
      maxPrice: 0,
      minPrice: 0,
      query: type ? '' : queryForMatch
    });
    exactMatch = false;
  }

  const inStock = items.filter((item) => !item.soldOut);
  if (inStock.length) {
    items = inStock;
  } else if (items.length && (type || karat || maxPrice || minPrice)) {
    const nearby = filterItems(catalog, {
      type,
      karat,
      maxPrice: 0,
      minPrice: 0,
      query: type ? '' : queryForMatch
    }).filter((item) => !item.soldOut);
    if (nearby.length) {
      items = nearby;
      exactMatch = false;
    }
  }

  const picked = sortItems(items, budgetYen || maxPrice).slice(0, 3).map(itemView);
  const message = exactMatch
    ? picked.length
      ? '条件に合う商品です。写真と品番は画面のカードに出ます。品番は声に出さないでください。'
      : '条件に合う商品は見つかりませんでした。'
    : picked.length
      ? '条件にぴったり合う商品はありませんでした。近い商品を返しています。写真と品番は画面のカードに出ます。品番は声に出さないでください。'
      : '条件に合う商品は見つかりませんでした。';

  return {
    note: catalog.note,
    source: catalog.source,
    exactMatch,
    count: picked.length,
    message,
    items: picked
  };
}

function findItem(idOrName) {
  const catalog = loadCatalog();
  const q = String(idOrName || '').trim();
  if (!q) return null;
  const upper = q.toUpperCase();
  return (
    catalog.items.find((item) => {
      const sku = String(item.sku || item.id || '').toUpperCase();
      return item.id === q || sku === upper || item.name === q || displayName(item.name) === q || item.name.includes(q);
    }) || null
  );
}

const SET_TYPES = ['ネックレス', 'ピアス', 'ブレスレット', 'バングル', 'リング'];

function parseYenAmount(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return Math.round(value);
  const text = String(value || '')
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/,/g, '')
    .trim();
  if (!text) return 0;
  const man = text.match(/(\d+(?:\.\d+)?)\s*万/);
  if (man) return Math.round(Number(man[1]) * 10000);
  const yen = text.match(/(\d+)\s*円/);
  if (yen) return Number(yen[1]);
  const n = Number(text);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function occasionProfile(text) {
  const t = String(text || '');
  if (/結婚|婚礼|フォーマル|式典|セレモニー|お呼ばれ/.test(t)) {
    return { label: 'フォーマル', types: ['ネックレス', 'ピアス'], preferKarat: '18K' };
  }
  if (/食事|ディナー|パーティー|デート|夜|レストラン|会食/.test(t)) {
    return { label: '食事会', types: ['ネックレス', 'ピアス'], preferKarat: '18K' };
  }
  if (/日常|デイリー|普段|仕事|オフィス|通勤|カジュアル/.test(t)) {
    return { label: '日常', types: ['ピアス', 'ブレスレット'], preferKarat: '' };
  }
  if (/プレゼント|ギフト|贈り物/.test(t)) {
    return { label: 'プレゼント', types: ['ネックレス', 'ピアス'], preferKarat: '' };
  }
  return { label: t.trim() || 'セット', types: ['ネックレス', 'ピアス'], preferKarat: '' };
}

function parseSetTypes(value, fallback) {
  const text = String(value || '').trim();
  if (!text) return fallback.slice();
  const found = [];
  for (const type of SET_TYPES) {
    if (text.includes(type) || (type === 'ピアス' && text.includes('イヤリング')) || (type === 'リング' && text.includes('指輪'))) {
      found.push(type);
    }
  }
  if (found.length) return found;
  const parts = text
    .split(/[、,と\s]+/)
    .map((part) => normalizeType(part))
    .filter((type) => SET_TYPES.includes(type));
  return parts.length ? [...new Set(parts)] : fallback.slice();
}

function itemColor(item) {
  const name = String(item.name || '');
  if (name.includes('3カラー') || name.includes('３カラー')) return '3';
  if (name.includes('2カラー') || name.includes('２カラー')) return '2';
  const yellow = name.includes('イエロー');
  const white = name.includes('ホワイト');
  if (yellow && white) return '2';
  if (white) return 'white';
  if (yellow) return 'yellow';
  return '';
}

function inStockOfType(catalog, type, karat) {
  return catalog.items.filter((item) => {
    if (item.soldOut) return false;
    if (item.type !== type) return false;
    if (karat && normalizeKarat(item.karat) && normalizeKarat(item.karat) !== karat) return false;
    return true;
  });
}

function cartesian(groups) {
  return groups.reduce((acc, group) => {
    if (!acc.length) return group.map((item) => [item]);
    const next = [];
    for (const combo of acc) {
      for (const item of group) next.push(combo.concat(item));
    }
    return next;
  }, []);
}

function setTotal(items) {
  return items.reduce((sum, item) => sum + Number(item.priceYen || 0), 0);
}

function scoreSet(items, budgetYen, profile, karat) {
  const total = setTotal(items);
  let score = 0;
  if (budgetYen > 0) {
    if (total <= budgetYen) {
      score += 10000;
      score += Math.round((total / budgetYen) * 400);
    } else {
      score -= Math.round((total - budgetYen) / 100);
    }
  } else {
    score += Math.round(total / 1000);
  }

  const karats = items.map((item) => normalizeKarat(item.karat)).filter(Boolean);
  if (karats.length >= 2 && karats.every((value) => value === karats[0])) score += 120;
  if (karat && karats.length && karats.every((value) => value === karat)) score += 80;
  if (profile.preferKarat) {
    const preferred = items.filter((item) => normalizeKarat(item.karat) === profile.preferKarat).length;
    score += preferred * 35;
  }

  const colors = items.map(itemColor).filter(Boolean);
  if (colors.length >= 2 && colors.every((value) => value === colors[0])) score += 50;
  return score;
}

function pickBestSet(combos, budgetYen, profile, karat) {
  if (!combos.length) return null;
  const ranked = combos
    .map((items) => ({ items, total: setTotal(items), score: scoreSet(items, budgetYen, profile, karat) }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (budgetYen > 0) {
        const da = Math.abs(a.total - budgetYen);
        const db = Math.abs(b.total - budgetYen);
        if (da !== db) return da - db;
      }
      return a.total - b.total;
    });
  return ranked[0];
}

function suggestSet(args = {}) {
  const catalog = loadCatalog();
  const query = String(args.query || args.occasion || args.scene || '').trim();
  const occasionText = String(args.occasion || args.scene || query).trim();
  const profile = occasionProfile(occasionText);
  const types = parseSetTypes(args.types || args.type || query, profile.types);
  const karat = args.karat ? normalizeKarat(args.karat) : '';
  const budgetYen =
    parseYenAmount(args.budgetYen) ||
    parseYenAmount(args.maxPriceYen) ||
    parseYenAmount(query) ||
    parseYenAmount(occasionText);

  const groups = types.map((type) => inStockOfType(catalog, type, karat));
  const missing = types.filter((type, i) => !groups[i].length);
  let combos = missing.length ? [] : cartesian(groups);
  let usedKarat = karat;
  if (!combos.length && karat) {
    const relaxed = types.map((type) => inStockOfType(catalog, type, ''));
    if (relaxed.every((group) => group.length)) {
      combos = cartesian(relaxed);
      usedKarat = '';
    }
  }

  const picked = pickBestSet(combos, budgetYen, profile, usedKarat);
  const items = picked ? picked.items.map(itemView) : [];
  const totalYen = picked ? picked.total : 0;
  const withinBudget = !budgetYen || (picked && totalYen <= budgetYen);
  const exactMatch = Boolean(picked) && withinBudget && !missing.length && (!karat || usedKarat === karat);

  let message;
  if (!picked) {
    message = '条件に合うセットは組めませんでした。';
  } else if (!withinBudget) {
    message =
      '予算内のセットはありませんでした。近いセットを返しています。写真と品番は画面のカードに出ます。品番は声に出さないでください。';
  } else if (karat && usedKarat !== karat) {
    message =
      '指定の金性だけではセットが組めませんでした。近いセットを返しています。写真と品番は画面のカードに出ます。品番は声に出さないでください。';
  } else {
    message = '予算と場面に合わせたセットです。写真と品番は画面のカードに出ます。品番は声に出さないでください。';
  }

  return {
    note: catalog.note,
    source: catalog.source,
    exactMatch,
    count: items.length,
    occasion: profile.label,
    types,
    budgetYen: budgetYen || 0,
    budgetSpeech: budgetYen ? `${yenSpeech(budgetYen)}（ぜいこみ）` : '',
    totalYen,
    totalLabel: totalYen ? `${yen(totalYen)}（税込）` : '',
    totalSpeech: totalYen ? `${yenSpeech(totalYen)}（ぜいこみ）` : '',
    withinBudget: Boolean(picked) && withinBudget,
    message,
    items
  };
}

module.exports = {
  loadCatalog,
  searchProducts,
  suggestSet,
  findItem,
  itemView,
  yenSpeech,
  displayName
};
