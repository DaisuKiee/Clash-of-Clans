/**
 * News Service
 *
 * Supercell's Clash of Clans blog has no public JSON API, but the page is a
 * Next.js app that embeds its article list in a <script id="__NEXT_DATA__">
 * JSON blob. We fetch that page server-side, parse the blob, and return the
 * article cards. Cached in-memory so we hit supercell.com at most twice an hour.
 *
 * This is best-effort scraping: if the page markup changes or the request
 * fails, we return the last good cache (or an empty list) rather than throwing.
 */

import logger from '../utils/logger.js';

const BLOG_URL = 'https://supercell.com/en/games/clashofclans/blog/';
const SITE_ORIGIN = 'https://supercell.com';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

let cache = { at: 0, items: [] };

const absolute = (url) => {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `${SITE_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
};

/** Map one raw article from __NEXT_DATA__ to the shape the client uses. */
const mapArticle = (a) => ({
  title: a?.title || 'Untitled',
  category: a?.category || 'Clash of Clans',
  description: a?.descriptionForNewsArchive || null,
  image: a?.thumbnail?.imgUrl || null,
  url: absolute(a?.linkUrl),
  publishDate: a?.publishDate || null,
  isSmall: !!a?.isSmallNews,
});

const parseArticles = (html) => {
  const m = html.match(
    /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/
  );
  if (!m) return [];
  let data;
  try {
    data = JSON.parse(m[1]);
  } catch {
    return [];
  }
  const articles = data?.props?.pageProps?.articles;
  if (!Array.isArray(articles)) return [];
  return articles.map(mapArticle).filter((a) => a.title && a.url);
};

/**
 * Latest Clash of Clans blog posts, newest first. Served from cache when fresh.
 * @param {boolean} force - bypass the cache
 */
export const getLatestNews = async (force = false) => {
  const fresh = Date.now() - cache.at < CACHE_TTL_MS;
  if (!force && fresh && cache.items.length) return cache.items;

  try {
    const res = await fetch(BLOG_URL, {
      headers: {
        'User-Agent': 'AlwaysFilipinoClanNetwork/1.0 (+clan portal news mirror)',
        Accept: 'text/html',
      },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const items = parseArticles(html).sort(
      (a, b) => new Date(b.publishDate || 0) - new Date(a.publishDate || 0)
    );
    if (items.length) {
      cache = { at: Date.now(), items };
    }
    return items.length ? items : cache.items;
  } catch (err) {
    logger.warn(`News fetch failed (${err.message}); serving ${cache.items.length} cached item(s).`);
    return cache.items; // graceful degradation
  }
};

/**
 * The most recent post that announces the Gold Pass season skins, if any.
 * Supercell doesn't expose skin/hero data via API, so the official blog post
 * (which names the theme and shows the art) is the reliable source.
 */
export const getGoldPassSkinPost = async () => {
  const items = await getLatestNews();
  return (
    items.find((a) => /gold\s*pass|hero\s*skin/i.test(a.title)) || null
  );
};

export default { getLatestNews, getGoldPassSkinPost };
