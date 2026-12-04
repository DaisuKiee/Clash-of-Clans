import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Clock, CalendarDays, ExternalLink, Sparkles, Shirt, Newspaper } from 'lucide-react';
import apiService from '../services/api';

/* ------------------------------------------------------------------ */
/*  Theme                                                              */
/* ------------------------------------------------------------------ */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800&display=swap');

.af-gp {
  --af-gold: #ffc83d;
  --af-gold-deep: #e58b12;
  --af-wood: #6b4a1e;
  --af-wood-dark: #3f2a10;
  --af-edge: #141c33;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff; min-height: 100vh;
  background:
    linear-gradient(180deg, rgba(43,29,12,.80), rgba(26,18,8,.88) 70%, rgba(18,12,6,.94)),
    url('/assets/backgrounds/goldpass.jpg');
  background-size: cover, cover;
  background-position: center, center;
  background-attachment: fixed, fixed;
}
.af-gp .af-display {
  font-family: 'Lilita One', 'Nunito', sans-serif; letter-spacing: .02em;
  text-shadow: -2px -2px 0 var(--af-edge), 2px -2px 0 var(--af-edge), -2px 2px 0 var(--af-edge), 2px 2px 0 var(--af-edge), 0 4px 0 var(--af-edge);
}
.af-gp-hero {
  position: relative; display: flex; align-items: center; gap: 1rem; overflow: hidden;
  padding: 1.1rem 1.3rem; border: 5px solid #241705; border-radius: 20px;
  background: radial-gradient(120% 140% at 0% 0%, rgba(255,200,61,.25), transparent 55%), linear-gradient(180deg, #7a5422, var(--af-wood-dark));
  box-shadow: inset 0 3px 0 rgba(255,255,255,.18), 0 8px 0 #241705, 0 16px 26px rgba(0,0,0,.35);
}
.af-gp-crest {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 84px; height: 84px; border-radius: 16px;
  background: radial-gradient(circle at 50% 30%, #ffe07a, var(--af-gold-deep));
  border: 4px solid #241705; box-shadow: inset 0 2px 0 rgba(255,255,255,.4), 0 4px 0 #241705;
}
.af-card {
  background: linear-gradient(180deg, #3a2a12, #241705);
  border: 4px solid #241705; border-radius: 18px;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.12), 0 6px 0 #140d05, 0 14px 22px rgba(0,0,0,.35);
}
.af-card--gold { background: linear-gradient(180deg, #8a6417, #5a3f0d); border-color: #241705; }
.af-chip {
  display: inline-flex; align-items: center; gap: .3rem; font-weight: 800; font-size: .72rem;
  padding: .18rem .6rem; border-radius: 999px; border: 2px solid var(--af-edge); background: #241705; color: #ffe0a3;
}
.af-bar { height: 16px; border-radius: 999px; background: rgba(0,0,0,.45); border: 2px solid #241705; overflow: hidden; box-shadow: inset 0 2px 4px rgba(0,0,0,.5); }
.af-bar > i { display: block; height: 100%; background: linear-gradient(90deg, #ffe07a, var(--af-gold-deep)); }
.af-big { font-family: 'Lilita One', sans-serif; font-size: clamp(1.8rem, 6vw, 2.6rem); color: var(--af-gold); text-shadow: 0 3px 0 rgba(0,0,0,.5); line-height: 1; }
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
  display: grid; grid-template-columns: 180px 1fr; gap: 1rem; align-items: center;
  padding: .75rem; border-radius: 16px; text-decoration: none;
  background: linear-gradient(180deg, #2f2110, #221607);
  border: 3px solid #241705; box-shadow: inset 0 2px 0 rgba(255,255,255,.1), 0 4px 0 #140d05;
  transition: transform .15s, filter .15s;
}
.af-news-card:hover { transform: translateY(-2px); filter: brightness(1.08); }
.af-news-thumb {
  width: 180px; height: 101px; object-fit: cover; border-radius: 10px;
  background: #1a1105; border: 2px solid #241705; flex-shrink: 0;
}
.af-news-tag {
  display: inline-flex; align-items: center; font-weight: 800; font-size: .66rem; letter-spacing: .04em;
  text-transform: uppercase; color: #fff; padding: .22rem .7rem; border-radius: 999px;
  background: linear-gradient(180deg, #ff5fa8, #e01f7d); box-shadow: 0 1px 0 rgba(0,0,0,.3);
}
.af-news-date { font-weight: 800; font-size: .72rem; color: #c9b48c; text-transform: uppercase; letter-spacing: .03em; }
.af-news-title { font-weight: 800; font-size: 1.05rem; color: #fff; line-height: 1.2; margin-top: .3rem; }
@media (max-width: 640px) {
  .af-news-card { grid-template-columns: 1fr; }
  .af-news-thumb { width: 100%; height: 160px; }
  .af-gp-hero { flex-direction: column; text-align: center; padding: 1rem; }
  .af-gp-crest { width: 64px; height: 64px; }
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

const fmtDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
    : '—';

const monthLabel = (iso) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '';

const countdown = (iso) => {
  if (!iso) return '—';
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return 'Ended';
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

// Progress 0..1 through the current season.
const seasonProgress = (startIso, endIso) => {
  const s = startIso ? new Date(startIso).getTime() : null;
  const e = endIso ? new Date(endIso).getTime() : null;
  if (!s || !e || e <= s) return 0;
  return Math.min(1, Math.max(0, (Date.now() - s) / (e - s)));
};

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function GoldPassPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [gp, setGp] = useState(null);
  // re-render each minute so countdowns stay live
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await apiService.getGoldPass();
        if (!cancelled) setGp(res?.data?.data || null);
      } catch {
        if (!cancelled) setError('Something went wrong loading this page.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const current = gp?.current;
  const next = gp?.next;
  const progress = useMemo(
    () => seasonProgress(current?.startTime, current?.endTime),
    [current?.startTime, current?.endTime]
  );

  return (
    <div className="af-gp">
      <style>{THEME_CSS}</style>
      <main className="max-w-4xl mx-auto px-4 pt-8 pb-24">
        {/* Hero */}
        <header className="af-gp-hero af-pop mb-6">
          <span className="af-gp-crest">
            <Crown className="w-11 h-11" style={{ color: '#3b2a0c' }} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="af-chip mb-1">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Season Pass
            </span>
            <h1 className="af-display text-3xl md:text-4xl" style={{ color: 'var(--af-gold)' }}>
              Gold Pass
            </h1>
            <p className="font-bold mt-1" style={{ color: '#ecd9b0' }}>
              Current season window, when the next one starts, and this season&apos;s skins.
            </p>
          </div>
        </header>

        {loading ? (
          <div className="space-y-4" aria-hidden="true">
            <div className="af-skel h-40" />
            <div className="af-skel h-40" />
          </div>
        ) : error ? (
          <div role="alert" className="af-card af-pop p-6 text-center" style={{ background: 'linear-gradient(180deg,#7d2a24,#4d1713)' }}>
            <p className="af-display text-2xl mb-1">Couldn&apos;t load the Gold Pass</p>
            <p className="font-bold">{error}</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Current + Next */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Current season */}
              <section className="af-card af-card--gold af-pop p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="af-display text-xl">Current season</h2>
                  <span className="af-chip">
                    {gp?.isCurrentActive ? 'Active' : 'Between seasons'}
                  </span>
                </div>
                <p className="af-big mb-1">{monthLabel(current?.startTime) || '—'}</p>
                <div className="flex items-center gap-2 text-sm font-bold mb-3" style={{ color: '#ffe0a3' }}>
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  Ends in {countdown(current?.endTime)}
                </div>
                <div className="af-bar mb-2"><i style={{ width: `${progress * 100}%` }} /></div>
                <div className="flex items-center justify-between text-xs font-bold" style={{ color: '#d9c7a0' }}>
                  <span>Started {fmtDate(current?.startTime)}</span>
                  <span>Ends {fmtDate(current?.endTime)}</span>
                </div>
              </section>

              {/* Next season */}
              <section className="af-card af-pop p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="af-display text-xl">Next Gold Pass</h2>
                  <CalendarDays className="w-5 h-5" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                </div>
                <p className="af-big mb-1">{monthLabel(next?.startTime) || '—'}</p>
                <div className="flex items-center gap-2 text-sm font-bold mb-3" style={{ color: '#ffe0a3' }}>
                  <Clock className="w-4 h-4" aria-hidden="true" />
                  Starts in {countdown(next?.startTime)}
                </div>
                <div className="flex items-center justify-between text-xs font-bold" style={{ color: '#d9c7a0' }}>
                  <span>Begins {fmtDate(next?.startTime)}</span>
                  <span>Runs to {fmtDate(next?.endTime)}</span>
                </div>
                <p className="text-xs font-semibold mt-3" style={{ color: '#b7a584' }}>
                  Seasons run back-to-back monthly; the next window begins the moment the current one ends.
                </p>
              </section>
            </div>

            {/* Season skins */}
            <section className="af-card af-card--gold af-pop p-5">
              <div className="flex items-center gap-2 mb-3">
                <Shirt className="w-5 h-5" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                <h2 className="af-display text-xl">Season skins &amp; hero</h2>
              </div>
              {gp?.skinPost ? (
                <a
                  href={gp.skinPost.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col sm:flex-row gap-4 items-start sm:items-center p-3 rounded-xl no-underline"
                  style={{ background: 'rgba(0,0,0,.3)', border: '2px solid #241705' }}
                >
                  {gp.skinPost.image && (
                    <img src={gp.skinPost.image} alt="" className="af-news-thumb" loading="lazy" />
                  )}
                  <div className="min-w-0">
                    <span className="af-news-tag mb-2">Gold Pass skins</span>
                    <p className="font-extrabold text-lg" style={{ color: '#ffe0a3' }}>{gp.skinPost.title}</p>
                    {gp.skinPost.description && (
                      <p className="text-sm mt-1" style={{ color: '#e8dcc2' }}>{gp.skinPost.description}</p>
                    )}
                    <span className="af-link mt-3">
                      See the skins &amp; hero <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              ) : (
                <p className="text-sm font-semibold" style={{ color: '#f0e2c4' }}>
                  The hero skin for this season isn&apos;t published through Supercell&apos;s API, so it can&apos;t
                  be pulled automatically. When the official Gold Pass reveal is posted, it&apos;ll appear here —
                  meanwhile the latest reveals are in the news below.
                </p>
              )}
            </section>

            {/* Link to the dedicated News page */}
            <section className="af-card af-pop p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Newspaper className="w-5 h-5" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                <div>
                  <h2 className="af-display text-xl">Clash of Clans news</h2>
                  <p className="text-sm font-semibold" style={{ color: '#cdbd9a' }}>
                    Latest announcements, updates and skin reveals.
                  </p>
                </div>
              </div>
              <Link to="/news" className="af-link self-start sm:self-auto">
                Open news <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default GoldPassPage;
