import { useEffect, useState } from 'react';
import { Newspaper, ExternalLink } from 'lucide-react';
import apiService from '../services/api';

/* ------------------------------------------------------------------ */
/*  Theme                                                              */
/* ------------------------------------------------------------------ */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800&display=swap');

.af-news-pg {
  --af-gold: #ffc83d;
  --af-gold-deep: #e58b12;
  --af-edge: #141c33;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff; min-height: 100vh;
  background:
    linear-gradient(180deg, rgba(43,29,12,.80), rgba(26,18,8,.88) 70%, rgba(18,12,6,.94)),
    url('/assets/backgrounds/newspage.jpg');
  background-size: cover, cover;
  background-position: center, center;
  background-attachment: fixed, fixed;
}
.af-news-pg .af-display {
  font-family: 'Lilita One', 'Nunito', sans-serif; letter-spacing: .02em;
  text-shadow: -2px -2px 0 var(--af-edge), 2px -2px 0 var(--af-edge), -2px 2px 0 var(--af-edge), 2px 2px 0 var(--af-edge), 0 4px 0 var(--af-edge);
}
.af-news-hero {
  position: relative; display: flex; align-items: center; gap: 1rem; overflow: hidden;
  padding: 1.1rem 1.3rem; border: 5px solid #241705; border-radius: 20px;
  background: radial-gradient(120% 140% at 0% 0%, rgba(255,200,61,.22), transparent 55%), linear-gradient(180deg, #7a5422, #3f2a10);
  box-shadow: inset 0 3px 0 rgba(255,255,255,.18), 0 8px 0 #241705, 0 16px 26px rgba(0,0,0,.35);
}
.af-news-crest {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 84px; height: 84px; border-radius: 16px;
  background: radial-gradient(circle at 50% 30%, #ff8fc0, #e01f7d);
  border: 4px solid #241705; box-shadow: inset 0 2px 0 rgba(255,255,255,.4), 0 4px 0 #241705;
}
.af-card {
  background: linear-gradient(180deg, #3a2a12, #241705);
  border: 4px solid #241705; border-radius: 18px;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.12), 0 6px 0 #140d05, 0 14px 22px rgba(0,0,0,.35);
}
.af-chip {
  display: inline-flex; align-items: center; gap: .3rem; font-weight: 800; font-size: .72rem;
  padding: .18rem .6rem; border-radius: 999px; border: 2px solid var(--af-edge); background: #241705; color: #ffe0a3;
}
.af-link {
  display: inline-flex; align-items: center; gap: .4rem; font-weight: 800; font-size: .85rem;
  padding: .5rem .8rem; border-radius: 12px; border: 3px solid var(--af-edge); color: #fff;
  background: linear-gradient(180deg, #5a6d9c, #34456b); box-shadow: inset 0 2px 0 rgba(255,255,255,.25), 0 3px 0 var(--af-edge);
  transition: filter .15s;
}
.af-link:hover { filter: brightness(1.12); }
/* news cards — styled after the official CoC News Archive */
.af-news { display: grid; gap: .9rem; }
.af-news-card {
  display: grid; grid-template-columns: 200px 1fr; gap: 1.1rem; align-items: center;
  padding: .8rem; border-radius: 16px; text-decoration: none;
  background: linear-gradient(180deg, #2f2110, #221607);
  border: 3px solid #241705; box-shadow: inset 0 2px 0 rgba(255,255,255,.1), 0 4px 0 #140d05;
  transition: transform .15s, filter .15s;
}
.af-news-card:hover { transform: translateY(-2px); filter: brightness(1.08); }
.af-news-thumb {
  width: 200px; height: 112px; object-fit: cover; border-radius: 10px;
  background: #1a1105; border: 2px solid #241705; flex-shrink: 0;
}
.af-news-tag {
  display: inline-flex; align-items: center; font-weight: 800; font-size: .66rem; letter-spacing: .04em;
  text-transform: uppercase; color: #fff; padding: .22rem .7rem; border-radius: 999px;
  background: linear-gradient(180deg, #ff5fa8, #e01f7d); box-shadow: 0 1px 0 rgba(0,0,0,.3);
}
.af-news-date { font-weight: 800; font-size: .72rem; color: #c9b48c; text-transform: uppercase; letter-spacing: .03em; }
.af-news-title { font-weight: 800; font-size: 1.15rem; color: #fff; line-height: 1.2; margin-top: .35rem; }
@media (max-width: 640px) {
  .af-news-card { grid-template-columns: 1fr; }
  .af-news-thumb { width: 100%; height: 170px; }
  .af-news-hero { flex-direction: column; text-align: center; padding: 1rem; }
  .af-news-crest { width: 64px; height: 64px; }
}
.af-skel { position: relative; overflow: hidden; background: rgba(255,255,255,.12); border-radius: 12px; }
.af-skel::after { content: ''; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, rgba(255,255,255,.25), transparent); animation: af-sh 1.2s infinite; }
@keyframes af-sh { 100% { transform: translateX(100%); } }
@keyframes af-pop { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.af-pop { animation: af-pop .35s ease-out both; }
@media (prefers-reduced-motion: reduce) { .af-pop, .af-skel::after { animation: none; } }
`;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

// e.g. "1 DEC 2026" — matches the official News Archive style.
const fmtNewsDate = (iso) =>
  iso
    ? new Date(iso)
        .toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
        .toUpperCase()
    : '';

const OFFICIAL_BLOG = 'https://supercell.com/en/games/clashofclans/blog/';
const OFFICIAL_LINKS = [
  { label: 'Official news', href: OFFICIAL_BLOG },
  { label: 'Patch notes', href: 'https://clashofclans.fandom.com/wiki/Version_History' },
  { label: 'YouTube', href: 'https://www.youtube.com/@clashofclans' },
  { label: '@ClashofClans', href: 'https://twitter.com/ClashofClans' },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function NewsPage() {
  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await apiService.getNews();
        if (!cancelled) setNews(res?.data?.data || []);
      } catch {
        if (!cancelled) setNews([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="af-news-pg">
      <style>{THEME_CSS}</style>
      <main className="max-w-4xl mx-auto px-4 pt-8 pb-24">
        {/* Hero */}
        <header className="af-news-hero af-pop mb-6">
          <span className="af-news-crest">
            <Newspaper className="w-11 h-11" style={{ color: '#fff' }} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="af-chip mb-1">Clash of Clans</span>
            <h1 className="af-display text-3xl md:text-4xl" style={{ color: 'var(--af-gold)' }}>
              News
            </h1>
            <p className="font-bold mt-1" style={{ color: '#ecd9b0' }}>
              The latest official Clash of Clans announcements, updates and events.
            </p>
          </div>
        </header>

        {loading ? (
          <div className="space-y-4" aria-hidden="true">
            <div className="af-skel h-28" />
            <div className="af-skel h-28" />
            <div className="af-skel h-28" />
          </div>
        ) : (
          <div className="af-card af-pop p-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h2 className="af-display text-xl">News archive</h2>
              <a href={OFFICIAL_BLOG} target="_blank" rel="noopener noreferrer" className="af-link">
                Full archive <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            {news.length > 0 ? (
              <div className="af-news mb-4">
                {news.map((n) => (
                  <a key={n.url} href={n.url} target="_blank" rel="noopener noreferrer" className="af-news-card">
                    {n.image ? (
                      <img src={n.image} alt="" className="af-news-thumb" loading="lazy" />
                    ) : (
                      <div className="af-news-thumb" />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="af-news-tag">Blog – {n.category}</span>
                        <span className="af-news-date">{fmtNewsDate(n.publishDate)}</span>
                      </div>
                      <p className="af-news-title">{n.title}</p>
                      {n.description && (
                        <p className="text-sm mt-1" style={{ color: '#cdbd9a' }}>{n.description}</p>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm font-semibold mb-4" style={{ color: '#d9c7a0' }}>
                News couldn&apos;t be loaded right now. Follow the official channels below.
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              {OFFICIAL_LINKS.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="af-link">
                  {l.label}
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default NewsPage;
