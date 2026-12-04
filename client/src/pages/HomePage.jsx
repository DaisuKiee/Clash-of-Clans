import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Trophy, Crown, Newspaper, Swords, Shield, ArrowRight,
  Sparkles, Flame, ChevronDown, Star, ExternalLink,
} from 'lucide-react';
import apiService from '../services/api';
import { formatNumber } from '../utils/formatters';
import { getClanBadge, handleImageError } from '../utils/assetMapper';
import { clanBadgeFromClan } from '../utils/favicon';

/* ------------------------------------------------------------------ */
/*  Theme                                                              */
/* ------------------------------------------------------------------ */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800;900&display=swap');

.af-land {
  --af-gold: #ffc83d;
  --af-gold-deep: #e58b12;
  --af-green: #8ed12e;
  --af-green-deep: #4c9a12;
  --af-edge: #141c33;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff; min-height: 100vh;
  background:
    radial-gradient(130% 70% at 50% -10%, rgba(255,200,61,.16), transparent 55%),
    linear-gradient(180deg, rgba(43,29,12,.82), rgba(26,18,8,.9) 68%, rgba(18,12,6,.96)),
    url('/assets/backgrounds/homepage.jpg');
  background-size: cover; background-position: center; background-attachment: fixed;
}
.af-land .af-display {
  font-family: 'Lilita One', 'Nunito', sans-serif; letter-spacing: .02em;
  text-shadow: -2px -2px 0 var(--af-edge), 2px -2px 0 var(--af-edge), -2px 2px 0 var(--af-edge), 2px 2px 0 var(--af-edge), 0 4px 0 var(--af-edge);
}

/* ---- Hero ---- */
.af-hero {
  position: relative; min-height: min(78vh, 640px);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  text-align: center; padding: 3rem 1rem 3.5rem;
}
.af-hero-glow {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(60% 50% at 50% 35%, rgba(255,200,61,.22), transparent 70%);
}
.af-hero-crest {
  position: relative; display:flex; align-items:center; justify-content:center;
  width: 128px; height: 128px; border-radius: 28px; margin-bottom: 1.25rem;
  background: radial-gradient(circle at 50% 30%, rgba(255,200,61,.32), rgba(0,0,0,.3));
  border: 4px solid #241705; box-shadow: inset 0 2px 0 rgba(255,255,255,.28), 0 6px 0 #241705, 0 16px 30px rgba(0,0,0,.5);
}
.af-hero-crest::after {
  content: ''; position: absolute; inset: -6px; border-radius: 32px; z-index: -1;
  background: conic-gradient(from 0deg, transparent, rgba(255,200,61,.55), transparent 40%);
  animation: af-spin 6s linear infinite; opacity: .6;
}
.af-hero-crest img { width: 92px; height: 92px; object-fit: contain; filter: drop-shadow(0 4px 0 rgba(0,0,0,.5)); }
.af-kicker {
  display:inline-flex; align-items:center; gap:.4rem; font-weight:900; font-size:.74rem;
  letter-spacing:.2em; text-transform:uppercase; color:#ffd45e; margin-bottom:.75rem;
}
.af-hero h1 { font-family:'Lilita One',sans-serif; line-height:1; color:var(--af-gold); }
.af-scroll { position:absolute; bottom:1rem; left:50%; transform:translateX(-50%); opacity:.6; animation:af-bob 1.8s ease-in-out infinite; }

/* ---- Shared ---- */
.af-card {
  background: linear-gradient(180deg, rgba(58,42,18,.92), rgba(36,23,5,.95));
  border: 3px solid #241705; border-radius: 18px;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.1), 0 6px 0 #140d05, 0 14px 22px rgba(0,0,0,.35);
}
.af-chip {
  display:inline-flex; align-items:center; gap:.3rem; font-weight:800; font-size:.7rem;
  padding:.2rem .7rem; border-radius:999px; border:2px solid var(--af-edge); background:#241705; color:#ffe0a3;
}
.af-chip--main { background: linear-gradient(180deg,#ffd45e,#e58b12); color:#3b2a0c; border-color:#241705; }
.af-sec-title { display:flex; align-items:center; gap:.6rem; }
.af-sec-title::before { content:''; width:6px; height:1.4em; border-radius:3px; background:linear-gradient(180deg,var(--af-gold),var(--af-gold-deep)); box-shadow:0 2px 0 var(--af-edge); }

.af-stat b { display:block; font-family:'Lilita One',sans-serif; font-size:clamp(1.5rem,5vw,2.2rem); color:var(--af-gold); text-shadow:0 2px 0 rgba(0,0,0,.5); line-height:1; }
.af-stat span { font-size:.68rem; font-weight:800; color:#cdbd9a; text-transform:uppercase; letter-spacing:.05em; }

.af-btn {
  display:inline-flex; align-items:center; justify-content:center; gap:.5rem;
  font-family:'Lilita One',sans-serif; font-size:1.05rem; color:#fff;
  padding:.65rem 1.5rem; border:4px solid var(--af-edge); border-radius:14px;
  text-shadow:0 2px 0 rgba(0,0,0,.45); cursor:pointer; transition:filter .15s, transform .15s; text-decoration:none;
}
.af-btn:hover { filter:brightness(1.1); transform:translateY(-1px); }
.af-btn--gold { color:#3b2a0c; text-shadow:none; background:linear-gradient(180deg,#ffe07a,#e58b12); box-shadow:inset 0 3px 0 rgba(255,255,255,.5),0 5px 0 var(--af-edge); }
.af-btn--green { background:linear-gradient(180deg,var(--af-green),var(--af-green-deep)); box-shadow:inset 0 3px 0 rgba(255,255,255,.35),0 5px 0 var(--af-edge); }
.af-btn--wood { background:linear-gradient(180deg,#7a5422,#3f2a10); box-shadow:inset 0 3px 0 rgba(255,255,255,.25),0 5px 0 var(--af-edge); }
.af-btn--sm { font-size:.85rem; padding:.4rem 1rem; border-width:3px; }

.af-feat { display:block; text-decoration:none; height:100%; transition:transform .15s, filter .15s; }
.af-feat:hover { transform:translateY(-3px); filter:brightness(1.07); }
.af-feat-ico { display:flex; align-items:center; justify-content:center; width:52px; height:52px; border-radius:14px; border:3px solid var(--af-edge); box-shadow:inset 0 2px 0 rgba(255,255,255,.25),0 3px 0 var(--af-edge); }

.af-clan { display:flex; align-items:center; gap:.9rem; text-decoration:none; transition:filter .15s, transform .15s; }
.af-clan:hover { transform:translateY(-2px); filter:brightness(1.08); }
.af-clan--main { border-color: var(--af-gold); }

.af-newsmini { display:block; text-decoration:none; overflow:hidden; transition:transform .15s, filter .15s; }
.af-newsmini:hover { transform:translateY(-3px); filter:brightness(1.08); }
.af-newsmini img { width:100%; height:130px; object-fit:cover; border-bottom:3px solid #241705; }
.af-newstag { display:inline-flex; font-weight:800; font-size:.6rem; letter-spacing:.04em; text-transform:uppercase; color:#fff; padding:.18rem .6rem; border-radius:999px; background:linear-gradient(180deg,#ff5fa8,#e01f7d); }

.af-cta {
  text-align:center; padding:2.5rem 1.5rem; border-radius:22px; border:4px solid #241705;
  background:
    radial-gradient(90% 120% at 50% 0%, rgba(255,200,61,.22), transparent 60%),
    linear-gradient(180deg,#7a5422,#3f2a10);
  box-shadow:inset 0 3px 0 rgba(255,255,255,.18), 0 8px 0 #241705, 0 16px 28px rgba(0,0,0,.4);
}

@keyframes af-spin { to { transform: rotate(360deg); } }
@keyframes af-bob { 0%,100% { transform:translate(-50%,0); } 50% { transform:translate(-50%,6px); } }
@keyframes af-pop { from { opacity:0; transform:translateY(16px);} to {opacity:1; transform:none;} }
.af-pop { animation:af-pop .45s ease-out both; }
.af-skel { position:relative; overflow:hidden; background:rgba(255,255,255,.12); border-radius:14px; }
.af-skel::after { content:''; position:absolute; inset:0; transform:translateX(-100%); background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent); animation:af-sh 1.2s infinite; }
@keyframes af-sh { 100% { transform:translateX(100%);} }
@media (prefers-reduced-motion: reduce){ .af-pop,.af-skel::after,.af-hero-crest::after,.af-scroll{animation:none;} .af-feat:hover,.af-clan:hover,.af-btn:hover,.af-newsmini:hover{transform:none;} }

@media (max-width: 640px) {
  .af-hero { min-height: auto; padding: 2rem 1rem 2.5rem; }
  .af-hero-crest { width: 100px; height: 100px; }
  .af-hero-crest img { width: 72px; height: 72px; }
}
`;

const FEATURES = [
  { to: '/clans', label: 'Clans', icon: Users, grad: 'linear-gradient(180deg,#5a6d9c,#34456b)',
    blurb: 'Browse every clan in the family — rosters, stats and war history.' },
  { to: '/leaderboards', label: 'Leaderboards', icon: Trophy, grad: 'linear-gradient(180deg,#ffe07a,#e58b12)', dark: true,
    blurb: 'Top players by trophies, donations and war stars.' },
  { to: '/gold-pass', label: 'Gold Pass', icon: Crown, grad: 'linear-gradient(180deg,#ffd45e,#b8860b)', dark: true,
    blurb: 'Season window, next pass countdown, and this season’s skins.' },
  { to: '/news', label: 'News', icon: Newspaper, grad: 'linear-gradient(180deg,#ff5fa8,#e01f7d)',
    blurb: 'The latest official Clash of Clans announcements.' },
];

const fmtNewsDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase() : '';

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function HomePage() {
  const [org, setOrg] = useState(null);
  const [stats, setStats] = useState(null);
  const [clans, setClans] = useState([]);
  const [news, setNews] = useState([]);
  const [mainClan, setMainClan] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const orgsRes = await apiService.getOrganizations();
        const organization = orgsRes?.data?.data?.[0] || null;
        if (!cancelled) setOrg(organization);

        const [statsRes, clansRes, newsRes] = await Promise.allSettled([
          organization?.slug ? apiService.getOrganizationStats(organization.slug) : Promise.resolve(null),
          apiService.getClans(),
          apiService.getNews(),
        ]);
        if (cancelled) return;

        setStats(statsRes.status === 'fulfilled' ? statsRes.value?.data?.data || null : null);

        const list = clansRes.status === 'fulfilled' ? clansRes.value?.data?.data || [] : [];
        const active = list.filter((c) => c.isActive !== false);
        const sorted = [...active].sort(
          (a, b) =>
            (b.isMainClan ? 1 : 0) - (a.isMainClan ? 1 : 0) ||
            (b.cachedApiData?.clanPoints || 0) - (a.cachedApiData?.clanPoints || 0)
        );
        setClans(sorted.slice(0, 3));
        setMainClan(active.find((c) => c.isMainClan) || active[0] || null);

        setNews(newsRes.status === 'fulfilled' ? (newsRes.value?.data?.data || []).slice(0, 3) : []);
      } catch {
        /* landing still renders with static copy */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const orgName = org?.name || 'Always Filipino';
  const orgDesc =
    org?.description ||
    'A proud Filipino Clash of Clans community uniting multiple clans under one banner.';
  const heroBadge = clanBadgeFromClan(mainClan);

  const statItems = [
    { label: 'Clans', value: stats?.totalClans, icon: Shield },
    { label: 'Members', value: stats?.totalMembers, icon: Users },
    { label: 'War wins', value: stats?.totalWins, icon: Swords },
    { label: 'Clan points', value: stats?.totalTrophies, icon: Trophy },
    { label: 'Avg level', value: stats?.averageClanLevel, icon: Flame },
  ];

  return (
    <div className="af-land">
      <style>{THEME_CSS}</style>

      {/* ---- HERO ---- */}
      <section className="af-hero">
        <div className="af-hero-glow" aria-hidden="true" />
        <div className="relative af-pop flex flex-col items-center">
          <span className="af-hero-crest">
            {heroBadge ? (
              <img src={heroBadge} alt={`${orgName} badge`} onError={(e) => handleImageError(e, 'general')} />
            ) : (
              <Shield className="w-16 h-16" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
            )}
          </span>
          <span className="af-kicker"><Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Clash of Clans Community</span>
          <h1 style={{ fontSize: 'clamp(2.4rem, 9vw, 5rem)', textShadow: '0 4px 0 rgba(0,0,0,.5), 0 0 30px rgba(255,200,61,.3)' }}>
            {orgName}
          </h1>
          <p className="font-bold mt-4 max-w-2xl" style={{ color: '#f1e6cf', fontSize: 'clamp(1rem,2.6vw,1.2rem)' }}>
            {orgDesc}
          </p>
          <div className="flex flex-wrap gap-3 mt-7 justify-center">
            <Link to="/clans" className="af-btn af-btn--gold">
              <Users className="w-5 h-5" aria-hidden="true" /> Explore clans
            </Link>
            <Link to="/leaderboards" className="af-btn af-btn--green">
              <Trophy className="w-5 h-5" aria-hidden="true" /> Leaderboards
            </Link>
          </div>
        </div>
        <ChevronDown className="af-scroll w-7 h-7" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
      </section>

      <main className="max-w-5xl mx-auto px-4 pb-24 space-y-12">
        {/* ---- STATS ---- */}
        <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 -mt-4">
          {statItems.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="af-card af-stat af-pop p-4 text-center" style={{ animationDelay: `${i * 50}ms` }}>
                <Icon className="w-5 h-5 mx-auto mb-1.5" style={{ color: 'var(--af-gold)', opacity: .85 }} aria-hidden="true" />
                {loading ? <div className="af-skel h-7 w-14 mx-auto mb-1" /> : <b>{s.value != null ? formatNumber(Number(s.value)) : '—'}</b>}
                <span>{s.label}</span>
              </div>
            );
          })}
        </section>

        {/* ---- DISCOVER ---- */}
        <section>
          <h2 className="af-display af-sec-title text-2xl md:text-3xl mb-5" style={{ color: 'var(--af-gold)' }}>Discover</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <Link key={f.to} to={f.to} className="af-feat af-pop" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="af-card p-5 h-full flex items-start gap-4">
                    <span className="af-feat-ico" style={{ background: f.grad }}>
                      <Icon className="w-6 h-6" style={{ color: f.dark ? '#3b2a0c' : '#fff' }} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="af-display text-xl">{f.label}</h3>
                        <ArrowRight className="w-5 h-5 shrink-0" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                      </div>
                      <p className="text-sm font-semibold mt-1" style={{ color: '#cdbd9a' }}>{f.blurb}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ---- OUR CLANS ---- */}
        {(loading || clans.length > 0) && (
          <section>
            <div className="flex items-center justify-between mb-5 gap-2">
              <h2 className="af-display af-sec-title text-2xl md:text-3xl" style={{ color: 'var(--af-gold)' }}>Our clans</h2>
              <Link to="/clans" className="af-btn af-btn--wood af-btn--sm">View all <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {loading
                ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="af-skel h-28" />)
                : clans.map((c, i) => {
                    const api = c.cachedApiData || {};
                    return (
                      <Link key={c._id || c.slug} to={`/clans/${c.slug}`} className={`af-clan af-card af-pop p-4 ${c.isMainClan ? 'af-clan--main' : ''}`} style={{ animationDelay: `${i * 60}ms` }}>
                        <img src={getClanBadge(api.badgeUrls)} alt="" className="w-14 h-14 shrink-0" onError={(e) => handleImageError(e, 'general')} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="af-display text-lg truncate" style={{ textShadow: 'none' }}>{api.name || c.name}</p>
                            {c.isMainClan && <span className="af-chip af-chip--main">Main</span>}
                          </div>
                          <p className="text-xs font-bold" style={{ color: '#cdbd9a' }}>Lvl {api.clanLevel || '?'} · {formatNumber(api.members || 0)}/50 members</p>
                          <div className="flex items-center gap-3 mt-1 text-xs font-bold">
                            <span className="inline-flex items-center gap-1" style={{ color: '#ffe0a3' }}>
                              <Swords className="w-3 h-3" aria-hidden="true" /> {formatNumber(api.warWins || 0)} wins
                            </span>
                            {api.warWinStreak > 0 && (
                              <span className="inline-flex items-center gap-1" style={{ color: '#ff9f5a' }}>
                                <Flame className="w-3 h-3" aria-hidden="true" /> {api.warWinStreak} streak
                              </span>
                            )}
                          </div>
                        </div>
                        <ArrowRight className="w-5 h-5 shrink-0 self-center" style={{ color: 'var(--af-gold)', opacity: .7 }} aria-hidden="true" />
                      </Link>
                    );
                  })}
            </div>
          </section>
        )}

        {/* ---- LATEST NEWS ---- */}
        {news.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5 gap-2">
              <h2 className="af-display af-sec-title text-2xl md:text-3xl" style={{ color: 'var(--af-gold)' }}>Latest news</h2>
              <Link to="/news" className="af-btn af-btn--wood af-btn--sm">All news <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {news.map((n, i) => (
                <a key={n.url} href={n.url} target="_blank" rel="noopener noreferrer" className="af-newsmini af-card af-pop" style={{ animationDelay: `${i * 60}ms` }}>
                  {n.image ? <img src={n.image} alt="" loading="lazy" /> : <div style={{ height: 130, background: '#1a1105' }} />}
                  <div className="p-4">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="af-newstag">Blog</span>
                      <span className="text-xs font-bold" style={{ color: '#c9b48c' }}>{fmtNewsDate(n.publishDate)}</span>
                    </div>
                    <p className="font-extrabold leading-snug" style={{ color: '#fff' }}>{n.title}</p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* ---- JOIN CTA ---- */}
        <section className="af-cta af-pop">
          <Star className="w-10 h-10 mx-auto mb-2" fill="#ffd23f" style={{ color: '#ffd23f' }} aria-hidden="true" />
          <h2 className="af-display text-2xl md:text-3xl mb-2">Want to clash with us?</h2>
          <p className="font-bold max-w-xl mx-auto mb-5" style={{ color: '#f1e6cf' }}>
            {orgName} is always looking for active war players. Find a clan that fits your Town Hall and jump into the next war.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/clans" className="af-btn af-btn--gold"><Users className="w-5 h-5" aria-hidden="true" /> Find your clan</Link>
            {mainClan?.cachedApiData?.tag && (
              <a
                href={`https://link.clashofclans.com/en?action=OpenClanProfile&tag=${encodeURIComponent(mainClan.cachedApiData.tag)}`}
                target="_blank" rel="noopener noreferrer" className="af-btn af-btn--wood"
              >
                Open in game <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default HomePage;
