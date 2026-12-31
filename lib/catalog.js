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

module.exports = {
  loadCatalog,
  searchProducts,
  findItem,
  itemView,
  yenSpeech,
  displayName
};
