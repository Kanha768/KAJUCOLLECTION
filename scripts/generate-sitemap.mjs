import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_ORIGIN = 'https://kajucollection.unaux.com';
const FIREBASE_PROJECT_ID = 'kaju-collection-be1ca';
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;
const VALID_DOC_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const SIZES = ['S', 'M', 'L', 'XL'];

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function readNum(field) {
  if (!field || typeof field !== 'object') return undefined;
  if (typeof field.integerValue === 'string' || typeof field.integerValue === 'number') {
    const n = Number(field.integerValue);
    return Number.isFinite(n) ? n : undefined;
  }
  if (typeof field.doubleValue === 'number') {
    return Number.isFinite(field.doubleValue) ? field.doubleValue : undefined;
  }
  return undefined;
}

function readBool(field) {
  if (!field || typeof field !== 'object') return undefined;
  if (typeof field.booleanValue === 'boolean') return field.booleanValue;
  return undefined;
}

function readStr(field) {
  if (!field || typeof field !== 'object') return '';
  return typeof field.stringValue === 'string' ? field.stringValue : '';
}

function isProductPublicAndAvailable(fields) {
  if (!fields || typeof fields !== 'object') return false;

  const title = readStr(fields.title).trim();
  const offerPrice = readNum(fields.offerPrice) ?? 0;
  if (!title || offerPrice <= 0) return false;

  if (readBool(fields.published) === false) return false;
  if (readBool(fields.isPublished) === false) return false;
  if (readBool(fields.active) === false) return false;
  if (readBool(fields.deleted) === true) return false;
  if (readBool(fields.isDeleted) === true) return false;
  if (readStr(fields.status).toLowerCase() === 'draft') return false;

  if (readBool(fields.inStock) === false) return false;

  const stockQty = readNum(fields.stockQuantity);
  if (typeof stockQty === 'number' && stockQty <= 0) return false;

  const sizeMapFields = fields.sizeQuantities?.mapValue?.fields;
  if (sizeMapFields && typeof sizeMapFields === 'object') {
    const rawSizes = Array.isArray(fields.sizes?.arrayValue?.values)
      ? fields.sizes.arrayValue.values
          .map((v) => readStr(v).trim().toUpperCase())
          .filter((s) => SIZES.includes(s))
      : [];
    const offeredSizes = rawSizes.length > 0 ? rawSizes : SIZES;
    const hasTrackedSizes = offeredSizes.some(
      (size) => typeof readNum(sizeMapFields[size]) === 'number'
    );
    if (
      hasTrackedSizes &&
      offeredSizes.every((size) => (readNum(sizeMapFields[size]) ?? 0) <= 0)
    ) {
      return false;
    }
  }

  return true;
}

async function fetchCollectionDocs(collectionName) {
  const docs = [];
  let pageToken = '';

  for (let page = 0; page < 10; page++) {
    const url = pageToken
      ? `${FIRESTORE_BASE}/${collectionName}?pageSize=300&pageToken=${encodeURIComponent(pageToken)}`
      : `${FIRESTORE_BASE}/${collectionName}?pageSize=300`;

    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      throw new Error(`Firestore HTTP ${res.status} for ${collectionName}`);
    }
    const data = await res.json();
    if (Array.isArray(data.documents)) {
      docs.push(...data.documents);
    }
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }

  return docs;
}

export async function generateFirestoreSitemap(options = {}) {
  const rootDir =
    options.rootDir ||
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const today = new Date().toISOString().slice(0, 10);

  let productDocs = [];
  let categoryDocs = [];

  try {
    [productDocs, categoryDocs] = await Promise.all([
      fetchCollectionDocs('products'),
      fetchCollectionDocs('categories'),
    ]);
  } catch (err) {
    if (options.strict) throw err;
    console.warn('[sitemap] Skipping update (Firestore unreachable):', err?.message || err);
    return { updated: false, productCount: 0, categoryCount: 0 };
  }

  const productEntries = [];
  const categoryMap = new Map();

  for (const catDoc of categoryDocs) {
    const name = readStr(catDoc.fields?.name).trim();
    if (!name || name.toLowerCase() === 'all') continue;
    const key = name.toLowerCase();
    const lastmod = catDoc.updateTime ? catDoc.updateTime.slice(0, 10) : today;
    if (!categoryMap.has(key)) {
      categoryMap.set(key, { name, lastmod });
    }
  }

  for (const prodDoc of productDocs) {
    const rawId = prodDoc.name?.split('/').pop() || '';
    if (!VALID_DOC_ID_RE.test(rawId)) continue;
    if (!isProductPublicAndAvailable(prodDoc.fields)) continue;

    const lastmod = prodDoc.updateTime ? prodDoc.updateTime.slice(0, 10) : today;
    productEntries.push({ id: rawId, lastmod });

    const prodCat = readStr(prodDoc.fields?.category).trim();
    if (prodCat && prodCat.toLowerCase() !== 'all') {
      const key = prodCat.toLowerCase();
      if (!categoryMap.has(key)) {
        categoryMap.set(key, { name: prodCat, lastmod });
      }
    }
  }

  const urlNodes = [
    {
      loc: `${SITE_ORIGIN}/`,
      lastmod: today,
      changefreq: 'daily',
      priority: '1.0',
    },
    ...Array.from(categoryMap.values()).map((cat) => ({
      loc: `${SITE_ORIGIN}/?category=${encodeURIComponent(cat.name)}`,
      lastmod: cat.lastmod,
      changefreq: 'weekly',
      priority: '0.8',
    })),
    ...productEntries.map((prod) => ({
      loc: `${SITE_ORIGIN}/product/${encodeURIComponent(prod.id)}`,
      lastmod: prod.lastmod,
      changefreq: 'weekly',
      priority: '0.9',
    })),
  ];

  const urlBlocks = urlNodes.map(
    (u) =>
      `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlBlocks.join('\n')}\n</urlset>\n`;

  const publicPath = path.resolve(rootDir, 'public/sitemap.xml');
  fs.writeFileSync(publicPath, xml, 'utf8');

  const distDir = path.resolve(rootDir, 'dist');
  if (fs.existsSync(distDir)) {
    fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), xml, 'utf8');
  }

  const htdocsDir = path.resolve(rootDir, 'htdocs');
  if (fs.existsSync(htdocsDir)) {
    fs.writeFileSync(path.resolve(htdocsDir, 'sitemap.xml'), xml, 'utf8');
  }

  return {
    updated: true,
    productCount: productEntries.length,
    categoryCount: categoryMap.size,
    totalUrls: urlNodes.length,
    xml,
  };
}

const isDirectCli =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectCli) {
  generateFirestoreSitemap({ strict: false })
    .then((result) => {
      console.log(
        `[sitemap] Updated=${result.updated} | Categories=${result.categoryCount} | ActiveProducts=${result.productCount} | TotalURLs=${result.totalUrls ?? 0}`
      );
    })
    .catch((err) => {
      console.error('[sitemap] Error:', err);
      process.exit(1);
    });
}
