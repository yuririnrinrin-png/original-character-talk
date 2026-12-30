const fs = require('fs');
const path = require('path');

const EMPTY = { summary: null, recent: [], wishlist: [] };
const BLOB_PATH = 'talk-data/memory.json';

function useBlob() {
  return Boolean(process.env.VERCEL);
}

function localPath() {
  return path.join(process.cwd(), '.talk-data', 'memory.json');
}

function normalize(memory) {
  return {
    summary: memory?.summary || null,
    recent: Array.isArray(memory?.recent) ? memory.recent : [],
    wishlist: Array.isArray(memory?.wishlist) ? memory.wishlist : []
  };
}

async function readBlob() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('公開サイトの記憶の置き場がまだありません');
  }
  const { get } = require('@vercel/blob');
  try {
    const file = await get(BLOB_PATH, { access: 'private', useCache: false });
    if (!file || file.statusCode !== 200 || !file.stream) return { ...EMPTY };
    const text = await new Response(file.stream).text();
    return normalize(JSON.parse(text));
  } catch (err) {
    if (String(err?.message || err).includes('not found') || err?.statusCode === 404) {
      return { ...EMPTY };
    }
    throw err;
  }
}

async function writeBlob(memory) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('公開サイトの記憶の置き場がまだありません');
  }
  const { put } = require('@vercel/blob');
  await put(BLOB_PATH, JSON.stringify(memory, null, 2), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json'
  });
}

function readLocal() {
  try {
    return normalize(JSON.parse(fs.readFileSync(localPath(), 'utf8')));
  } catch {
    return { ...EMPTY };
  }
}

function writeLocal(memory) {
  fs.mkdirSync(path.dirname(localPath()), { recursive: true });
  fs.writeFileSync(localPath(), JSON.stringify(memory, null, 2), 'utf8');
}

async function loadMemory() {
  if (useBlob()) return readBlob();
  return readLocal();
}

async function saveMemory(memory) {
  const next = normalize(memory);
  if (useBlob()) {
    await writeBlob(next);
    return next;
  }
  writeLocal(next);
  return next;
}

module.exports = {
  loadMemory,
  saveMemory
};
