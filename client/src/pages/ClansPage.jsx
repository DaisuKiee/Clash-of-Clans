import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Search, Shield, Trophy, Swords } from 'lucide-react';
import api from '../services/api';
import { formatNumber } from '../utils/formatters';

/* ------------------------------------------------------------------ */
/*  Config: adjust this to match your router                           */
/* ------------------------------------------------------------------ */

// Where "View clan" goes. The profile route is /clans/:slug.
const clanPath = (clan) => `/clans/${clan.slug || clan._id}`;

const SORTS = [
  { key: 'clanPoints', label: 'Points' },
  { key: 'members', label: 'Members' },
  { key: 'clanLevel', label: 'Level' },
  { key: 'warWins', label: 'War wins' },
  { key: 'name', label: 'Name' },
];

const getValue = (clan, key) =>
  key === 'name' ? clan.cachedApiData?.name || clan.name || '' : clan.cachedApiData?.[key] || 0;

/* ------------------------------------------------------------------ */
/*  Theme (same look as HomePage)                                      */
/* ------------------------------------------------------------------ */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800&display=swap');

.af-home {
  --af-sky-top: #4aa8f0;
  --af-sky-bottom: #1d5fb8;
  --af-panel: #34456b;
  --af-panel-dark: #243252;
  --af-panel-edge: #141c33;
  --af-gold: #ffc83d;
  --af-gold-deep: #e58b12;
  --af-green: #8ed12e;
  --af-green-deep: #4c9a12;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff;
  min-height: 100vh;
  background:
    linear-gradient(180deg, rgba(20,40,70,.70), rgba(16,28,54,.82) 70%, rgba(12,20,40,.9)),
    url('/assets/backgrounds/clanpage.jpg');
  background-size: cover, cover;
  background-position: center, center;
  background-attachment: fixed, fixed;
}
.af-home .af-display {
  font-family: 'Lilita One', 'Nunito', sans-serif;
  letter-spacing: .02em;
  text-shadow:
    -2px -2px 0 var(--af-panel-edge), 2px -2px 0 var(--af-panel-edge),
    -2px 2px 0 var(--af-panel-edge), 2px 2px 0 var(--af-panel-edge),
    0 4px 0 var(--af-panel-edge);
}
.af-panel {
  background: linear-gradient(180deg, var(--af-panel), var(--af-panel-dark));
  border: 4px solid var(--af-panel-edge);
  border-radius: 18px;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.18), 0 6px 0 var(--af-panel-edge), 0 14px 24px rgba(0,0,0,.25);
}
.af-inset {
  background: rgba(10, 16, 34, .45);
  border: 2px solid var(--af-panel-edge);
  border-radius: 12px;
  box-shadow: inset 0 3px 6px rgba(0,0,0,.35);
}
.af-input {
  background: #f3e3b8;
  color: #3b2a14;
  font-weight: 800;
  border: 3px solid var(--af-panel-edge);
  border-radius: 10px;
  box-shadow: inset 0 3px 0 rgba(0,0,0,.18);
  outline: none;
}
.af-input::placeholder { color: #8a7650; }
.af-input:focus-visible { box-shadow: inset 0 3px 0 rgba(0,0,0,.18), 0 0 0 4px var(--af-gold); }

.af-btn {
  display: inline-block;
  font-family: 'Lilita One', sans-serif;
  font-size: 1.1rem;
  color: #fff;
  text-align: center;
  padding: .55rem 1.25rem;
  border: 4px solid var(--af-panel-edge);
  border-radius: 12px;
  background: linear-gradient(180deg, var(--af-green), var(--af-green-deep));
  box-shadow: inset 0 3px 0 rgba(255,255,255,.45), 0 5px 0 var(--af-panel-edge);
  text-shadow: 0 2px 0 rgba(0,0,0,.45);
  cursor: pointer;
  transition: transform .08s, box-shadow .08s, filter .15s;
}
.af-btn:hover { filter: brightness(1.08); }
.af-btn:active { transform: translateY(4px); box-shadow: inset 0 3px 0 rgba(255,255,255,.45), 0 1px 0 var(--af-panel-edge); }
.af-btn:focus-visible { outline: 4px solid #fff; outline-offset: 2px; }

.af-chip {
  font-weight: 800;
  font-size: .9rem;
  padding: .35rem .8rem;
  border-radius: 999px;
  border: 2px solid var(--af-panel-edge);
  background: var(--af-panel);
  color: #fff;
  cursor: pointer;
  transition: background .15s;
}
.af-chip:hover { background: #4a5f92; }
.af-chip:focus-visible { outline: 3px solid var(--af-gold); outline-offset: 2px; }
.af-chip[aria-pressed='true'] {
  background: linear-gradient(180deg, var(--af-gold), var(--af-gold-deep));
  color: #3b2a14;
}

.af-stat { padding: .75rem .5rem; text-align: center; }
.af-stat b {
  display: block;
  font-family: 'Lilita One', sans-serif;
  font-size: 1.6rem;
  line-height: 1.1;
  color: var(--af-gold);
  text-shadow: 0 2px 0 rgba(0,0,0,.5);
}
.af-stat span { font-size: .8rem; font-weight: 700; color: #c9d4ee; }

.af-card { transition: transform .15s; }
.af-card:hover { transform: translateY(-3px); }
.af-card:focus-within { outline: 4px solid var(--af-gold); outline-offset: 3px; }

.af-meter { height: 12px; border-radius: 999px; overflow: hidden; }
.af-meter > div { height: 100%; background: linear-gradient(180deg, var(--af-green), var(--af-green-deep)); }

@keyframes af-shimmer { 100% { transform: translateX(100%); } }
.af-skel { position: relative; overflow: hidden; background: rgba(255,255,255,.12); border-radius: 10px; }
.af-skel::after {
  content: ''; position: absolute; inset: 0; transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.25), transparent);
  animation: af-shimmer 1.2s infinite;
}
@keyframes af-pop { from { opacity: 0; transform: translateY(12px) scale(.98); } to { opacity: 1; transform: none; } }
.af-pop { animation: af-pop .35s ease-out both; }

@media (prefers-reduced-motion: reduce) {
  .af-pop, .af-skel::after { animation: none; }
  .af-btn, .af-card { transition: none; }
  .af-card:hover { transform: none; }
}
`;

/* ------------------------------------------------------------------ */
/*  Components                                                         */
/* ------------------------------------------------------------------ */

function Stat({ value, label }) {
  return (
    <div className="af-inset af-stat">
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

function ClanTile({ clan }) {
  const api = clan.cachedApiData || {};
  const name = api.name || clan.name;
  const members = api.members || 0;
  const description = clan.customDescription || api.description;
  const openSlots = 50 - members;

  return (
    <article className="af-panel af-card p-5 flex flex-col">
      <div className="flex items-center gap-4 mb-4">
        {api.badgeUrls?.medium ? (
          <img
            src={api.badgeUrls.medium}
            alt=""
            width={64}
            height={64}
            loading="lazy"
            className="w-16 h-16 shrink-0 drop-shadow-[0_4px_0_rgba(20,28,51,.8)]"
          />
        ) : (
          <Shield className="w-16 h-16 shrink-0" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
        )}
        <div className="min-w-0">
          <h2 className="af-display text-2xl text-white break-words">{name}</h2>
          <p className="text-sm font-bold" style={{ color: '#c9d4ee' }}>
            {api.tag || clan.clanTag}
            {api.location?.name ? ` · ${api.location.name}` : ''}
          </p>
        </div>
      </div>

      {description && (
        <p className="af-inset p-3 mb-4 text-sm leading-relaxed line-clamp-3" style={{ color: '#e7ecf9' }}>
          {description}
        </p>
      )}

      <div className="grid grid-cols-3 gap-2 mb-4">
        <Stat value={api.clanLevel || 0} label="Level" />
        <Stat value={formatNumber(api.clanPoints || 0)} label="Points" />
        <Stat value={formatNumber(api.warWins || 0)} label="War wins" />
      </div>

      <div className="mb-5">
        <div className="flex justify-between text-sm font-extrabold mb-1">
          <span>{members}/50 members</span>
          <span style={{ color: openSlots > 0 ? 'var(--af-green)' : '#ff9b93' }}>
            {openSlots > 0 ? `${openSlots} open` : 'Full'}
          </span>
        </div>
        <div
          className="af-inset af-meter"
          role="img"
          aria-label={`${members} of 50 member slots filled`}
        >
          <div style={{ width: `${Math.min(100, (members / 50) * 100)}%` }} />
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-3">
        <span className="text-sm font-bold" style={{ color: '#c9d4ee' }}>
          {api.requiredTrophies ? `${formatNumber(api.requiredTrophies)}+ trophies` : 'Any trophies'}
        </span>
        <Link to={clanPath(clan)} className="af-btn" aria-label={`View ${name}`}>
          View clan
        </Link>
      </div>
    </article>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="af-panel p-5">
          <div className="flex items-center gap-4 mb-4">
            <div className="af-skel w-16 h-16 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="af-skel h-6 w-3/4" />
              <div className="af-skel h-4 w-1/2" />
            </div>
          </div>
          <div className="af-skel h-16 mb-4" />
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="af-skel h-16" />
            <div className="af-skel h-16" />
            <div className="af-skel h-16" />
          </div>
          <div className="af-skel h-10" />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function ClansPage() {
  const [clans, setClans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState('clanPoints');
  const [organization, setOrganization] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [orgResponse, clansResponse] = await Promise.all([
        api.getOrganizations().catch(() => ({ data: { data: [] } })),
        api.getClans(),
      ]);

      setOrganization(orgResponse.data.data?.[0] || orgResponse.data?.[0] || null);
      setClans((clansResponse.data.data || []).filter((clan) => clan.isActive));
    } catch (err) {
      console.error('Failed to fetch clans:', err);
      setError('We could not load the clans. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const visibleClans = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = q
      ? clans.filter((clan) => {
          const name = (clan.name || '').toLowerCase();
          const tag = (clan.cachedApiData?.tag || '').toLowerCase();
          const description = (
            clan.customDescription ||
            clan.cachedApiData?.description ||
            ''
          ).toLowerCase();
          return name.includes(q) || tag.includes(q) || description.includes(q);
        })
      : [...clans];

    list.sort((a, b) =>
      sortKey === 'name'
        ? getValue(a, 'name').localeCompare(getValue(b, 'name'))
        : getValue(b, sortKey) - getValue(a, sortKey)
    );
    return list;
  }, [clans, searchTerm, sortKey]);

  const totals = useMemo(() => {
    const sum = (key) => clans.reduce((acc, c) => acc + (c.cachedApiData?.[key] || 0), 0);
    return {
      members: sum('members'),
      points: sum('clanPoints'),
      wins: sum('warWins'),
      avgLevel: clans.length ? Math.round(sum('clanLevel') / clans.length) : 0,
    };
  }, [clans]);

  return (
    <div className="af-home">
      <style>{THEME_CSS}</style>

      <main className="max-w-6xl mx-auto px-4 pt-12 pb-24">
        {/* Header */}
        <header className="mb-8 text-center">
          <h1
            className="af-display"
            style={{ fontSize: 'clamp(2.4rem, 7vw, 4rem)', lineHeight: 1, color: 'var(--af-gold)' }}
          >
            {organization?.name ? `${organization.name} clans` : 'All clans'}
          </h1>
          {organization?.description && (
            <p
              className="text-lg font-bold mt-4 max-w-2xl mx-auto"
              style={{ textShadow: '0 2px 0 rgba(20,28,51,.7)' }}
            >
              {organization.description}
            </p>
          )}
        </header>

        {loading && <GridSkeleton />}

        {error && !loading && (
          <div
            role="alert"
            className="af-panel af-pop p-6 text-center max-w-2xl mx-auto"
            style={{ background: 'linear-gradient(180deg, #b93a33, #7d1f1b)' }}
          >
            <p className="af-display text-2xl mb-1">Couldn&apos;t load clans</p>
            <p className="font-bold mb-4">{error}</p>
            <button type="button" className="af-btn" onClick={fetchData}>
              Try again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Totals */}
            {clans.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
                <div className="af-panel p-1">
                  <Stat value={formatNumber(totals.members)} label="Total members" />
                </div>
                <div className="af-panel p-1">
                  <Stat value={formatNumber(totals.points)} label="Combined clan points" />
                </div>
                <div className="af-panel p-1">
                  <Stat value={formatNumber(totals.wins)} label="War wins" />
                </div>
                <div className="af-panel p-1">
                  <Stat value={totals.avgLevel} label="Average clan level" />
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <p className="flex items-center gap-2 text-xl font-extrabold" style={{ textShadow: '0 2px 0 rgba(20,28,51,.7)' }} aria-live="polite">
                <Users className="w-6 h-6" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                {visibleClans.length} {visibleClans.length === 1 ? 'clan' : 'clans'}
              </p>

              <div className="w-full md:w-96">
                <label htmlFor="clan-search" className="sr-only">
                  Search clans
                </label>
                <input
                  id="clan-search"
                  type="search"
                  className="af-input w-full px-4 py-3"
                  placeholder="Search by name, tag or description"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-6" role="group" aria-label="Sort clans by">
              <span className="text-sm font-extrabold flex items-center gap-1" style={{ color: 'var(--af-gold)', textShadow: '0 1px 0 rgba(20,28,51,.7)' }}>
                <Trophy className="w-4 h-4" aria-hidden="true" /> Sort by
              </span>
              {SORTS.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  className="af-chip"
                  aria-pressed={sortKey === s.key}
                  onClick={() => setSortKey(s.key)}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Grid / empty state */}
            {visibleClans.length === 0 ? (
              <div className="af-panel af-pop p-10 text-center max-w-xl mx-auto">
                {searchTerm ? (
                  <Search className="w-14 h-14 mx-auto mb-3" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                ) : (
                  <Swords className="w-14 h-14 mx-auto mb-3" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                )}
                <h2 className="af-display text-2xl mb-2">
                  {searchTerm ? 'No clans match your search' : 'No clans yet'}
                </h2>
                <p className="font-bold mb-4" style={{ color: '#c9d4ee' }}>
                  {searchTerm
                    ? `Nothing matches "${searchTerm}". Try a shorter name or a clan tag.`
                    : 'No active clans have been added yet. Check back soon.'}
                </p>
                {searchTerm && (
                  <button type="button" className="af-btn" onClick={() => setSearchTerm('')}>
                    Clear search
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 af-pop">
                {visibleClans.map((clan) => (
                  <ClanTile key={clan._id} clan={clan} />
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default ClansPage;