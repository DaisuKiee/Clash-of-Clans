import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Award, Swords, Home, Users, Medal } from 'lucide-react';
import apiService from '../services/api';
import { formatNumber, formatTag } from '../utils/formatters';
import { getTownHallIcon } from '../utils/clashkingAssets';

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

const CRITERIA = [
  { value: 'trophies', label: 'Trophies', icon: Trophy, field: 'trophies' },
  { value: 'donations', label: 'Donations', icon: Award, field: 'donations' },
  { value: 'warStars', label: 'War stars', icon: Swords, field: 'warStars' },
  { value: 'townHall', label: 'Town Hall', icon: Home, field: 'townHallLevel' },
  { value: 'expLevel', label: 'XP level', icon: Medal, field: 'expLevel' },
  { value: 'versusTrophies', label: 'Builder trophies', icon: Trophy, field: 'versusTrophies' },
];

/*
  Player shape helpers. If your API names things differently,
  this is the only place to change.
*/
const merged = (player) => ({ ...(player.cachedApiData || {}), ...player });

const getLeagueIcon = (player) => {
  const p = merged(player);
  const urls = p.league?.iconUrls || p.leagueTier?.iconUrls || {};
  return p.leagueIcon || urls.medium || urls.small || urls.tiny || null;
};

const getLeagueName = (player) => {
  const p = merged(player);
  return p.league?.name || p.leagueTier?.name || 'Unranked';
};

const getClanName = (player) => {
  const p = merged(player);
  return p.clanName || p.clan?.name || '';
};

/*
  Leaderboard players only carry full data (league, Town Hall, clan) when they
  have had a full player sync. The clan's own member list has that data for
  everyone in the clan, so fill any gaps from it, matching by player tag.
*/
const normTag = (t) => String(t || '').replace(/^#/, '').toUpperCase();

const buildMemberIndex = (clans) => {
  const index = new Map();
  clans.forEach((clan) => {
    (clan.cachedApiData?.memberList || []).forEach((m) => {
      index.set(normTag(m.tag), { ...m, clanName: clan.cachedApiData?.name || clan.name });
    });
  });
  return index;
};

const enrichPlayer = (player, index) => {
  const m = index.get(normTag(player.playerTag));
  if (!m) return player;
  const base = merged(player);
  const patch = {};
  if (base.townHallLevel == null && m.townHallLevel != null) patch.townHallLevel = m.townHallLevel;
  if (!base.league && !base.leagueTier) {
    if (m.league) patch.league = m.league;
    if (m.leagueTier) patch.leagueTier = m.leagueTier;
  }
  if (!base.clan && !base.clanName && m.clanName) patch.clanName = m.clanName;
  return { ...player, ...patch };
};

/* ------------------------------------------------------------------ */
/*  Theme (same look as the other pages)                               */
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
    url('/assets/backgrounds/leaderboardpage.jpg');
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
.af-input:focus-visible { box-shadow: inset 0 3px 0 rgba(0,0,0,.18), 0 0 0 4px var(--af-gold); }

.af-btn {
  font-family: 'Lilita One', sans-serif;
  font-size: 1.1rem;
  color: #fff;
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
  display: inline-flex;
  align-items: center;
  gap: .35rem;
  font-weight: 800;
  font-size: .9rem;
  padding: .4rem .9rem;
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

.af-table { width: 100%; border-collapse: separate; border-spacing: 0 6px; min-width: 520px; }
.af-table th {
  font-family: 'Lilita One', sans-serif;
  font-weight: 400;
  text-align: left;
  padding: .4rem .75rem;
  color: var(--af-gold);
}
.af-table td { padding: .5rem .75rem; background: rgba(10,16,34,.4); font-weight: 700; }
.af-table td:first-child { border-radius: 10px 0 0 10px; }
.af-table td:last-child { border-radius: 0 10px 10px 0; }
.af-table tr:hover td { background: rgba(255,255,255,.1); }
.af-table tr.af-row-top td { background: rgba(255,200,61,.18); }
.af-table td.af-active { color: var(--af-gold); font-family: 'Lilita One', sans-serif; font-size: 1.15rem; }

.af-podium-gold   { background: linear-gradient(180deg, #ffe27a, #e9a21b); color: #3b2a14; }
.af-podium-silver { background: linear-gradient(180deg, #e3e9f5, #9aa7c7); color: #1d2740; }
.af-podium-bronze { background: linear-gradient(180deg, #f0a56b, #b3642b); color: #3a1c08; }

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
  .af-btn { transition: none; }
}
`;

/* ------------------------------------------------------------------ */
/*  Components                                                         */
/* ------------------------------------------------------------------ */

function LeagueIcon({ player, size = 32 }) {
  const [failed, setFailed] = useState(false);
  const src = getLeagueIcon(player);
  const leagueName = getLeagueName(player);

  // If no league icon URL and player is likely unranked (under 400 trophies typically)
  // Just show a gray trophy icon
  if (!src || failed) {
    return (
      <div
        style={{
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(100, 100, 100, 0.3)',
          borderRadius: '50%',
        }}
        title={leagueName}
      >
        <Trophy
          aria-hidden="true"
          style={{ width: size * 0.6, height: size * 0.6, color: '#888', opacity: 0.8 }}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={leagueName}
      title={leagueName}
      width={size}
      height={size}
      loading="lazy"
      style={{ width: size, height: size, objectFit: 'contain' }}
      onError={() => setFailed(true)}
    />
  );
}

function PodiumSpot({ player, place, tone, criteria }) {
  const sizes = { 1: 96, 2: 76, 3: 76 };
  const labels = { 1: '1st', 2: '2nd', 3: '3rd' };
  const value = merged(player)[criteria.field];

  return (
    <div
      className={`af-panel af-podium-${tone} text-center px-2 py-4 md:p-6 min-w-0`}
      style={{ marginTop: place === 1 ? 0 : place === 2 ? 32 : 56 }}
    >
      <div className="flex justify-center mb-2">
        <LeagueIcon player={player} size={sizes[place]} />
      </div>
      <p className="af-display text-2xl md:text-3xl" style={{ textShadow: 'none' }}>
        {labels[place]}
      </p>
      <p className="font-extrabold text-base md:text-xl truncate">{player.name}</p>
      <p className="font-bold text-sm opacity-80 truncate">{getLeagueName(player)}</p>
      <p className="af-display text-xl md:text-2xl mt-2" style={{ textShadow: 'none' }}>
        {formatNumber(value || 0)}
      </p>
      <p className="text-xs font-bold opacity-80">{criteria.label}</p>
    </div>
  );
}

function BoardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="grid grid-cols-3 gap-3 mb-8 items-start">
        <div className="af-skel h-48 mt-8" />
        <div className="af-skel h-56" />
        <div className="af-skel h-48 mt-14" />
      </div>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="af-skel h-12 mb-2" />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function LeaderboardsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rawPlayers, setRawPlayers] = useState([]);
  const [clans, setClans] = useState([]);
  const [activeCriteria, setActiveCriteria] = useState('trophies');
  const [selectedClan, setSelectedClan] = useState('all');
  const requestId = useRef(0);

  const memberIndex = useMemo(() => buildMemberIndex(clans), [clans]);
  const players = useMemo(
    () => rawPlayers.map((player) => enrichPlayer(player, memberIndex)),
    [rawPlayers, memberIndex]
  );

  const criteria = CRITERIA.find((c) => c.value === activeCriteria) || CRITERIA[0];
  const CriteriaIcon = criteria.icon;
  const selectedClanName = clans.find((c) => c.clanTag === selectedClan)?.name;

  useEffect(() => {
    (async () => {
      try {
        const response = await apiService.getClans({ isActive: true });
        setClans(response.data.data || []);
      } catch (err) {
        console.error('Error fetching clans:', err);
      }
    })();
  }, []);

  const fetchLeaderboard = useCallback(async () => {
    const id = ++requestId.current; // ignore stale responses when filters change quickly
    setLoading(true);
    setError(null);

    try {
      const clanTag = selectedClan !== 'all' ? selectedClan : null;
      const response = await apiService.getLeaderboard(activeCriteria, 100, clanTag);
      if (id === requestId.current) setRawPlayers(response.data.data || []);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
      if (id === requestId.current) {
        setError(err.response?.data?.error || 'We could not load the leaderboard. Try again.');
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [activeCriteria, selectedClan]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  const showClan = selectedClan === 'all';

  return (
    <div className="af-home">
      <style>{THEME_CSS}</style>

      <main className="max-w-5xl mx-auto px-4 pt-12 pb-24">
        {/* Header */}
        <header className="text-center mb-8">
          <h1
            className="af-display"
            style={{ fontSize: 'clamp(2.4rem, 7vw, 4rem)', lineHeight: 1, color: 'var(--af-gold)' }}
          >
            Leaderboards
          </h1>
          <p className="text-lg font-bold mt-3" style={{ textShadow: '0 2px 0 rgba(20,28,51,.7)' }}>
            Top players ranked by {criteria.label.toLowerCase()}
          </p>
        </header>

        {/* Filters */}
        <div className="af-panel p-4 md:p-5 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-end gap-5">
            <div className="flex-1">
              <h2 className="af-display text-xl mb-2" style={{ color: 'var(--af-gold)' }}>
                Ranking
              </h2>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Ranking category">
                {CRITERIA.map((c) => {
                  const Icon = c.icon;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      className="af-chip"
                      aria-pressed={activeCriteria === c.value}
                      onClick={() => setActiveCriteria(c.value)}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:w-64">
              <label htmlFor="clan-filter" className="af-display text-xl block mb-2" style={{ color: 'var(--af-gold)' }}>
                Clan
              </label>
              <select
                id="clan-filter"
                value={selectedClan}
                onChange={(e) => setSelectedClan(e.target.value)}
                className="af-input w-full px-3 py-2"
              >
                <option value="all">All clans</option>
                {clans.map((clan) => (
                  <option key={clan._id} value={clan.clanTag}>
                    {clan.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="af-inset mt-4 p-3 flex items-center gap-3" aria-live="polite">
            <CriteriaIcon className="w-6 h-6 shrink-0" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
            <p className="font-extrabold">
              {loading ? 'Loading…' : `Top ${players.length} players by ${criteria.label.toLowerCase()}`}
              {!showClan && selectedClanName && (
                <span className="font-bold" style={{ color: '#c9d4ee' }}>
                  {' '}
                  in {selectedClanName}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <BoardSkeleton />
        ) : error ? (
          <div
            role="alert"
            className="af-panel af-pop p-6 text-center max-w-2xl mx-auto"
            style={{ background: 'linear-gradient(180deg, #b93a33, #7d1f1b)' }}
          >
            <p className="af-display text-2xl mb-1">Couldn&apos;t load the leaderboard</p>
            <p className="font-bold mb-4">{error}</p>
            <button type="button" className="af-btn" onClick={fetchLeaderboard}>
              Try again
            </button>
          </div>
        ) : players.length === 0 ? (
          <div className="af-panel af-pop p-10 text-center max-w-xl mx-auto">
            <Users className="w-14 h-14 mx-auto mb-3" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
            <h2 className="af-display text-2xl mb-2">No players yet</h2>
            <p className="font-bold" style={{ color: '#c9d4ee' }}>
              {showClan
                ? 'Player data has not been synced yet. Check back soon.'
                : 'This clan has no players on the board. Pick another clan.'}
            </p>
          </div>
        ) : (
          <div className="af-pop">
            {/* Podium */}
            {players.length >= 3 && (
              <div className="grid grid-cols-3 gap-2 md:gap-4 items-start mb-10" aria-label="Top three players">
                <PodiumSpot player={players[1]} place={2} tone="silver" criteria={criteria} />
                <PodiumSpot player={players[0]} place={1} tone="gold" criteria={criteria} />
                <PodiumSpot player={players[2]} place={3} tone="bronze" criteria={criteria} />
              </div>
            )}

            {/* Full table */}
            <div className="af-panel p-3 md:p-5">
              <div className="overflow-x-auto">
                <table className="af-table">
                  <caption className="sr-only">
                    Players ranked by {criteria.label.toLowerCase()}
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Rank</th>
                      <th scope="col">Player</th>
                      {showClan && <th scope="col">Clan</th>}
                      <th scope="col">Town Hall</th>
                      <th scope="col">{criteria.label}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {players.map((player, index) => {
                      const p = merged(player);
                      const th = p.townHallLevel;
                      return (
                        <tr key={player.playerTag || player._id || index} className={index < 3 ? 'af-row-top' : ''}>
                          <td>
                            <div className="flex items-center gap-2">
                              <LeagueIcon player={player} size={32} />
                              <span className="af-display text-lg" style={{ color: 'var(--af-gold)', textShadow: 'none' }}>
                                {index + 1}
                              </span>
                            </div>
                          </td>
                          <td>
                            <Link
                              to={`/players/${encodeURIComponent(player.playerTag)}`}
                              className="block hover:underline"
                            >
                              <div style={{ color: '#ffe08a' }}>{player.name}</div>
                              {player.playerTag && (
                                <div className="text-xs" style={{ color: '#c9d4ee' }}>
                                  {formatTag(player.playerTag)}
                                </div>
                              )}
                            </Link>
                          </td>
                          {showClan && <td>{getClanName(player) || '—'}</td>}
                          <td>
                            {th ? (
                              <div className="flex items-center gap-2">
                                <img
                                  src={getTownHallIcon(th)}
                                  alt=""
                                  width={28}
                                  height={28}
                                  loading="lazy"
                                  className="w-7 h-7"
                                  onError={(e) => {
                                    e.currentTarget.style.visibility = 'hidden';
                                  }}
                                />
                                <span>TH{th}</span>
                              </div>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="af-active">{formatNumber(p[criteria.field] || 0)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        <p
          className="text-center text-sm font-bold mt-10"
          style={{ textShadow: '0 1px 0 rgba(20,28,51,.7)' }}
        >
          Rankings update periodically from the official Clash of Clans API.
        </p>
      </main>
    </div>
  );
}

export default LeaderboardsPage;