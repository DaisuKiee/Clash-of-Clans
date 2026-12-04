import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Shield,
  Users,
  Trophy,
  Swords,
  MapPin,
  Info,
  Castle,
  Search,
  ArrowLeft,
  Gift,
  Target,
  Medal,
  Coins,
  Flame,
  ChevronDown,
  Crown,
} from 'lucide-react';
import apiService from '../services/api';
import { formatNumber, formatTag, formatRelativeTime } from '../utils/formatters';
import { getClanBadge, handleImageError } from '../utils/assetMapper';
import { getTownHallIcon } from '../utils/clashkingAssets';

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

// Where a member card goes. Change to match your player route in App.jsx.
const playerPath = (member) => `/players/${String(member.playerTag).replace(/^#/, '')}`;

const ROLE_LABEL = {
  leader: 'Leader',
  coLeader: 'Co-leader',
  admin: 'Elder',
  member: 'Member',
};
const ROLE_ORDER = { leader: 0, coLeader: 1, admin: 2, member: 3 };

/*
  Supercell's new league system returns `leagueTier` (the icons with the tier
  number on them), while older data uses `league`. Check both, plus a plain
  `leagueIcon` string if your backend stores one.
*/
const getMemberLeague = (data = {}) => {
  const league = data.leagueTier || data.league || null;
  const urls = league?.iconUrls || {};
  return {
    name: league?.name || '',
    icon: data.leagueIcon || urls.small || urls.medium || urls.tiny || null,
  };
};

const SORTS = [
  { value: 'trophies', label: 'Trophies' },
  { value: 'townHall', label: 'Town Hall' },
  { value: 'donations', label: 'Donated' },
  { value: 'received', label: 'Received' },
  { value: 'role', label: 'Role' },
  { value: 'name', label: 'Name' },
];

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
  --af-red: #e5483f;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff;
  min-height: 100vh;
  background:
    linear-gradient(180deg, rgba(20,40,70,.70), rgba(16,28,54,.82) 70%, rgba(12,20,40,.9)),
    url('/assets/backgrounds/clanprofilepage.jpg');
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
  display: inline-flex;
  align-items: center;
  gap: .4rem;
  font-family: 'Lilita One', sans-serif;
  font-size: 1.1rem;
  color: #fff;
  padding: .5rem 1.25rem;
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
.af-btn--plain { background: linear-gradient(180deg, #5a6d9c, var(--af-panel)); font-size: .95rem; padding: .35rem .9rem; }

.af-chip {
  display: inline-flex;
  align-items: center;
  gap: .3rem;
  font-weight: 800;
  font-size: .9rem;
  padding: .3rem .8rem;
  border-radius: 999px;
  border: 2px solid var(--af-panel-edge);
  background: var(--af-panel);
  color: #fff;
}
.af-chip--gold { background: linear-gradient(180deg, var(--af-gold), var(--af-gold-deep)); color: #3b2a14; }
.af-chip--leader { background: var(--af-gold); color: #3b2a14; }
.af-chip--coLeader { background: #b98cf0; color: #2a1747; }
.af-chip--admin { background: #6fc3ff; color: #0f2c4a; }
.af-chip--member { background: #5c6c93; }
.af-chip--sm { font-size: .75rem; padding: .1rem .55rem; }
button.af-chip { cursor: pointer; transition: background .15s; }
button.af-chip:hover { background: #4a5f92; }
button.af-chip:focus-visible { outline: 3px solid var(--af-gold); outline-offset: 2px; }
button.af-chip[aria-pressed='true'] {
  background: linear-gradient(180deg, var(--af-gold), var(--af-gold-deep));
  color: #3b2a14;
}

.af-stat { padding: .75rem .6rem; display: flex; align-items: center; gap: .6rem; }
.af-stat b {
  display: block;
  font-family: 'Lilita One', sans-serif;
  font-size: 1.5rem;
  line-height: 1.1;
  color: var(--af-gold);
  text-shadow: 0 2px 0 rgba(0,0,0,.5);
  overflow-wrap: anywhere;
}
.af-stat span { font-size: .8rem; font-weight: 700; color: #c9d4ee; }

.af-member { display: block; padding: .85rem; transition: transform .15s; color: inherit; text-decoration: none; }
.af-member:hover { transform: translateY(-2px); background: rgba(255,255,255,.08); }
.af-member:focus-visible { outline: 3px solid var(--af-gold); outline-offset: 2px; }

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
  .af-btn, .af-member { transition: none; }
  .af-member:hover { transform: none; }
}
`;

/* ------------------------------------------------------------------ */
/*  Components                                                         */
/* ------------------------------------------------------------------ */

function Stat({ icon: Icon, color = 'var(--af-gold)', value, label }) {
  return (
    <div className="af-inset af-stat">
      <Icon className="w-7 h-7 shrink-0" style={{ color }} aria-hidden="true" />
      <div className="min-w-0">
        <b>{value}</b>
        <span>{label}</span>
      </div>
    </div>
  );
}

function SectionTitle({ icon: Icon, children }) {
  return (
    <h2 className="af-display text-2xl md:text-3xl flex items-center gap-2 mb-4">
      <Icon className="w-6 h-6" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
      {children}
    </h2>
  );
}

// CoC timestamps look like "20231225T100000.000Z" — not valid Date input.
const parseCocDate = (t) => {
  if (!t) return null;
  const m = String(t).match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})\.(\d{3})Z$/);
  const d = m
    ? new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}.${m[7]}Z`)
    : new Date(t);
  return Number.isNaN(d.getTime()) ? null : d;
};

const fmtRaidRange = (start, end) => {
  const s = parseCocDate(start);
  const e = parseCocDate(end);
  if (!s) return 'Raid weekend';
  const opts = { month: 'short', day: 'numeric' };
  const sStr = s.toLocaleDateString('en-US', opts);
  return e ? `${sStr} – ${e.toLocaleDateString('en-US', opts)}` : sStr;
};

function RaidStat({ icon: Icon, value, label, color = 'var(--af-gold)' }) {
  return (
    <div className="af-inset p-2.5 flex items-center gap-2">
      <Icon className="w-5 h-5 shrink-0" style={{ color }} aria-hidden="true" />
      <div className="min-w-0 leading-tight">
        <p className="font-extrabold text-sm" style={{ color: '#fff' }}>{value}</p>
        <p className="text-[0.68rem] font-bold uppercase tracking-wide" style={{ color: '#9fb0d0' }}>
          {label}
        </p>
      </div>
    </div>
  );
}

/**
 * One Clan Capital raid weekend, rendered from the full
 * ClanCapitalRaidSeason API object (summary stats always shown; top raiders +
 * the list of clans we raided revealed on expand).
 */
function RaidWeekend({ raid, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const ongoing = raid.state === 'ongoing';

  const topRaiders = [...(raid.members || [])]
    .sort((a, b) => (b.capitalResourcesLooted || 0) - (a.capitalResourcesLooted || 0))
    .slice(0, 6);

  const attackLog = (raid.attackLog || []).filter(
    (a) => (a.districtsDestroyed || 0) > 0 || (a.attackCount || 0) > 0
  );

  return (
    <div className="af-inset p-3 md:p-4">
      {/* Header — click to expand */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 text-left"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="af-chip"
            style={ongoing ? { background: 'var(--af-gold)', color: '#3a2400' } : undefined}
          >
            {ongoing ? 'Ongoing' : 'Ended'}
          </span>
          <span className="font-extrabold truncate" style={{ color: '#ffe08a' }}>
            {fmtRaidRange(raid.startTime, raid.endTime)}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-extrabold" style={{ color: 'var(--af-gold)' }}>
            {formatNumber(raid.capitalTotalLoot || 0)}
          </span>
          <Coins className="w-4 h-4" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
          <ChevronDown
            className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`}
            style={{ color: '#9fb0d0' }}
            aria-hidden="true"
          />
        </div>
      </button>

      {/* Summary stats — always visible */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
        <RaidStat icon={Swords} value={raid.raidsCompleted || 0} label="Raids won" />
        <RaidStat icon={Flame} value={raid.enemyDistrictsDestroyed || 0} label="Districts" color="#ff8a5c" />
        <RaidStat icon={Target} value={raid.totalAttacks || 0} label="Attacks" color="#8fd0ff" />
        <RaidStat icon={Medal} value={formatNumber(raid.offensiveReward || 0)} label="Raid medals" color="#ffd36b" />
      </div>

      {open && (
        <div className="mt-4 space-y-4">
          {/* Top raiders */}
          {topRaiders.length > 0 && (
            <div>
              <h4 className="font-extrabold text-sm mb-2 flex items-center gap-1.5" style={{ color: '#ffe08a' }}>
                <Crown className="w-4 h-4" aria-hidden="true" /> Top raiders
              </h4>
              <div className="space-y-1.5">
                {topRaiders.map((m, i) => (
                  <div key={m.tag || i} className="flex items-center gap-2 text-sm font-bold">
                    <span className="w-5 text-center shrink-0" style={{ color: '#9fb0d0' }}>{i + 1}</span>
                    <span className="flex-1 truncate" style={{ color: '#fff' }}>{m.name}</span>
                    <span className="shrink-0" style={{ color: '#8fd0ff' }}>
                      {m.attacks || 0}/{(m.attackLimit || 0) + (m.bonusAttackLimit || 0)} atk
                    </span>
                    <span className="shrink-0 text-right" style={{ color: 'var(--af-gold)', minWidth: '4.5rem' }}>
                      {formatNumber(m.capitalResourcesLooted || 0)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clans we raided (offense attack log) */}
          {attackLog.length > 0 && (
            <div>
              <h4 className="font-extrabold text-sm mb-2 flex items-center gap-1.5" style={{ color: '#ffe08a' }}>
                <Swords className="w-4 h-4" aria-hidden="true" /> Clans raided ({attackLog.length})
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {attackLog.map((a, i) => {
                  const d = a.defender || {};
                  const destroyed = a.districtsDestroyed || 0;
                  const total = a.districtCount || (d.districts ? d.districts.length : 0) || 0;
                  const cleared = total > 0 && destroyed >= total;
                  return (
                    <div key={d.tag || i} className="flex items-center gap-2 text-sm font-bold af-inset p-2">
                      {d.badgeUrls?.small && (
                        <img
                          src={d.badgeUrls.small}
                          alt=""
                          className="w-6 h-6 object-contain shrink-0"
                          onError={handleImageError}
                        />
                      )}
                      <span className="flex-1 truncate" style={{ color: '#fff' }}>{d.name || 'Enemy clan'}</span>
                      <span className="shrink-0" style={{ color: cleared ? '#6fe39a' : '#9fb0d0' }}>
                        {destroyed}/{total}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {raid.defensiveReward > 0 && (
            <p className="text-xs font-bold" style={{ color: '#9fb0d0' }}>
              Defensive medals earned:{' '}
              <span style={{ color: 'var(--af-gold)' }}>{formatNumber(raid.defensiveReward)}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function MemberCard({ member }) {
  const data = member.cachedApiData || {};
  const league = getMemberLeague(data);
  const [leagueFailed, setLeagueFailed] = useState(false);

  return (
    <Link to={playerPath(member)} className="af-inset af-member">
      <div className="flex items-center gap-3 mb-3">
        {league.icon && !leagueFailed ? (
          <img
            src={league.icon}
            alt={league.name}
            title={league.name}
            width={44}
            height={44}
            loading="lazy"
            className="w-11 h-11 object-contain shrink-0"
            onError={() => setLeagueFailed(true)}
          />
        ) : (
          <Trophy className="w-11 h-11 shrink-0" style={{ color: 'var(--af-gold)', opacity: 0.6 }} aria-hidden="true" />
        )}
        <div className="min-w-0 flex-1">
          <div className="font-extrabold truncate" style={{ color: '#ffe08a' }}>
            {member.name}
          </div>
          <div className="text-xs font-bold truncate" style={{ color: '#c9d4ee' }}>
            {formatTag(member.playerTag)}
          </div>
        </div>
        {data.townHallLevel ? (
          <div className="text-center shrink-0">
            <img
              src={getTownHallIcon(data.townHallLevel)}
              alt=""
              width={36}
              height={36}
              loading="lazy"
              className="w-9 h-9 mx-auto"
              onError={(e) => {
                e.currentTarget.style.visibility = 'hidden';
              }}
            />
            <div className="text-xs font-extrabold">TH{data.townHallLevel}</div>
          </div>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-2 text-sm font-bold">
        {data.role ? (
          <span className={`af-chip af-chip--sm af-chip--${data.role}`}>{ROLE_LABEL[data.role] || data.role}</span>
        ) : (
          <span />
        )}
        <span className="flex items-center gap-1" style={{ color: 'var(--af-gold)' }}>
          <Trophy className="w-4 h-4" aria-hidden="true" />
          {formatNumber(data.trophies || 0)}
        </span>
        <span className="flex items-center gap-1" style={{ color: '#c9d4ee' }} title="Donated / received">
          <Gift className="w-4 h-4" aria-hidden="true" />
          {formatNumber(data.donations || 0)}/{formatNumber(data.donationsReceived || 0)}
        </span>
      </div>
    </Link>
  );
}

function ProfileSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="af-panel p-6 mb-6 flex items-center gap-6">
        <div className="af-skel w-32 h-32 rounded-full" />
        <div className="flex-1 space-y-3">
          <div className="af-skel h-10 w-1/2" />
          <div className="af-skel h-5 w-1/4" />
          <div className="af-skel h-16 w-3/4" />
        </div>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="af-skel h-16" />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="af-skel h-24" />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function ClanProfilePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [clan, setClan] = useState(null);
  const [members, setMembers] = useState([]);
  const [capitalRaids, setCapitalRaids] = useState([]);
  const [sortBy, setSortBy] = useState('trophies');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchClanData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const clanResponse = await apiService.getClanBySlug(slug);
      setClan(clanResponse.data.data);

      const membersResponse = await apiService.getClanMembers(slug, { sortBy: 'trophies' });
      setMembers(membersResponse.data.data || []);

      try {
        const raidsResponse = await apiService.getCapitalRaids(slug, 5);
        setCapitalRaids(raidsResponse.data.data?.items || []);
      } catch {
        setCapitalRaids([]); // capital raids are optional
      }
    } catch (err) {
      console.error('Error fetching clan data:', err);
      setError(err.response?.data?.error || 'We could not load this clan. Try again.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchClanData();
  }, [fetchClanData]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? members.filter(
          (m) =>
            (m.name || '').toLowerCase().includes(q) ||
            String(m.playerTag || '').toLowerCase().includes(q)
        )
      : [...members];

    list.sort((a, b) => {
      const aData = a.cachedApiData || {};
      const bData = b.cachedApiData || {};
      switch (sortBy) {
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        case 'donations':
          return (bData.donations || 0) - (aData.donations || 0);
        case 'received':
          return (bData.donationsReceived || 0) - (aData.donationsReceived || 0);
        case 'townHall':
          return (bData.townHallLevel || 0) - (aData.townHallLevel || 0);
        case 'role':
          return (ROLE_ORDER[aData.role] ?? 3) - (ROLE_ORDER[bData.role] ?? 3);
        case 'trophies':
        default:
          return (bData.trophies || 0) - (aData.trophies || 0);
      }
    });
    return list;
  }, [members, sortBy, searchQuery]);

  const renderBody = () => {
    if (loading) return <ProfileSkeleton />;

    if (error || !clan) {
      return (
        <div
          role="alert"
          className="af-panel af-pop p-6 text-center max-w-2xl mx-auto"
          style={{ background: 'linear-gradient(180deg, #b93a33, #7d1f1b)' }}
        >
          <p className="af-display text-2xl mb-1">{error ? "Couldn't load clan" : 'Clan not found'}</p>
          <p className="font-bold mb-4">{error || 'Check the link and try again.'}</p>
          {error && (
            <button type="button" className="af-btn" onClick={fetchClanData}>
              Try again
            </button>
          )}
        </div>
      );
    }

    const clanData = clan.cachedApiData || {};
    const {
      badgeUrls,
      clanLevel,
      members: memberCount,
      clanPoints,
      clanCapitalPoints,
      requiredTrophies,
      warFrequency,
      warWins,
      warTies,
      warLosses,
      warWinStreak,
      type,
      location,
      description,
      clanCapital,
      warLeague,
    } = clanData;

    const wins = warWins || 0;
    const ties = warTies || 0;
    const losses = warLosses || 0;
    const totalWars = wins + ties + losses;
    const winRate = totalWars ? Math.round((wins / totalWars) * 100) : null;

    return (
      <div className="af-pop">
        {/* Header */}
        <section className="af-panel p-5 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-5 md:gap-8">
            <img
              src={getClanBadge(badgeUrls)}
              alt={`${clan.name} badge`}
              width={160}
              height={160}
              className="w-32 h-32 md:w-40 md:h-40 object-contain drop-shadow-[0_6px_0_rgba(20,28,51,.8)]"
              onError={(e) => handleImageError(e, 'general')}
            />

            <div className="flex-1 min-w-0 text-center md:text-left">
              <h1 className="af-display text-4xl md:text-5xl break-words mb-2">{clan.name}</h1>

              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-4">
                <span className="af-chip">{formatTag(clan.clanTag)}</span>
                <span className="af-chip af-chip--gold">Level {clanLevel || 0}</span>
                {type && <span className="af-chip capitalize">{type}</span>}
                {location?.name && (
                  <span className="af-chip">
                    <MapPin className="w-3 h-3" aria-hidden="true" />
                    {location.name}
                  </span>
                )}
              </div>

              {(description || clan.customDescription) && (
                <div className="af-inset p-4 mb-4 max-w-2xl text-left space-y-2">
                  {description && (
                    <p className="leading-relaxed" style={{ color: '#e7ecf9' }}>
                      {description}
                    </p>
                  )}
                  {clan.customDescription && (
                    <p className="italic font-bold" style={{ color: 'var(--af-gold)' }}>
                      {clan.customDescription}
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap justify-center md:justify-start gap-2">
                <Link to={`/clans/${slug}/war`} className="af-btn af-btn--green">
                  <Swords className="w-5 h-5" aria-hidden="true" />
                  View wars
                </Link>
                <Link to={`/clans/${slug}/war/opponent`} className="af-btn">
                  <Target className="w-5 h-5" aria-hidden="true" />
                  Scout opponent
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="af-panel p-5 md:p-6 mb-6">
          <SectionTitle icon={Trophy}>Clan stats</SectionTitle>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
            <Stat icon={Users} value={`${memberCount || 0}/50`} label="Members" />
            <Stat icon={Trophy} value={formatNumber(clanPoints || 0)} label="Clan points" />
            <Stat icon={Swords} color="#8ed12e" value={formatNumber(wins)} label="War wins" />
            <Stat icon={Swords} color="#ffe27a" value={warWinStreak || 0} label="Win streak" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            <Stat icon={Info} value={requiredTrophies ? formatNumber(requiredTrophies) : 'Any'} label="Required trophies" />
            <Stat icon={Shield} value={<span className="capitalize">{type || 'Open'}</span>} label="Clan type" />
            <Stat
              icon={Swords}
              value={<span className="capitalize">{warFrequency || 'Unknown'}</span>}
              label="War frequency"
            />
            {warLeague && <Stat icon={Trophy} value={warLeague.name} label="War league" />}
          </div>

          {totalWars > 0 && (
            <div>
              <div className="flex justify-between text-sm font-extrabold mb-1">
                <span>
                  {wins}W · {losses}L · {ties}T
                </span>
                <span style={{ color: 'var(--af-green)' }}>{winRate}% win rate</span>
              </div>
              <div
                className="af-inset h-5 overflow-hidden flex"
                role="img"
                aria-label={`${winRate}% win rate across ${totalWars} wars`}
              >
                <div style={{ width: `${(wins / totalWars) * 100}%`, background: 'var(--af-green)' }} />
                <div style={{ width: `${(ties / totalWars) * 100}%`, background: '#9aa7c7' }} />
                <div style={{ width: `${(losses / totalWars) * 100}%`, background: 'var(--af-red)' }} />
              </div>
            </div>
          )}
        </section>

        {/* Clan capital */}
        {clanCapital?.capitalHallLevel && (
          <section className="af-panel p-5 md:p-6 mb-6">
            <SectionTitle icon={Castle}>Clan Capital</SectionTitle>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Stat icon={Castle} value={`Level ${clanCapital.capitalHallLevel}`} label="Capital Hall" />
              {clanCapitalPoints !== undefined && (
                <Stat icon={Trophy} value={formatNumber(clanCapitalPoints)} label="Capital trophies" />
              )}
              {clanCapital.districts && (
                <Stat icon={MapPin} value={clanCapital.districts.length} label="Districts" />
              )}
            </div>

            {clanCapital.districts?.length > 0 && (
              <div className="mt-5">
                <h3 className="af-display text-xl mb-3">Districts</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {clanCapital.districts.map((district) => (
                    <div key={district.id} className="af-inset p-3">
                      <p className="font-extrabold text-sm" style={{ color: '#ffe08a' }}>
                        {district.name}
                      </p>
                      <p className="text-xs font-bold" style={{ color: '#c9d4ee' }}>
                        Level {district.districtHallLevel}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {capitalRaids.length > 0 && (
              <div className="mt-5">
                <h3 className="af-display text-xl mb-3">Raid weekends</h3>
                <div className="space-y-3">
                  {capitalRaids.slice(0, 5).map((raid, index) => (
                    <RaidWeekend
                      key={raid.startTime || index}
                      raid={raid}
                      defaultOpen={index === 0}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Members */}
        <section className="af-panel p-5 md:p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
            <h2 className="af-display text-2xl md:text-3xl flex items-center gap-2">
              <Users className="w-6 h-6" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
              Members ({filteredMembers.length})
            </h2>
            <div className="w-full md:w-64">
              <label htmlFor="member-search" className="sr-only">
                Search members
              </label>
              <input
                id="member-search"
                type="search"
                className="af-input w-full px-3 py-2"
                placeholder="Search by name or tag"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-5" role="group" aria-label="Sort members by">
            {SORTS.map((s) => (
              <button
                key={s.value}
                type="button"
                className="af-chip"
                aria-pressed={sortBy === s.value}
                onClick={() => setSortBy(s.value)}
              >
                {s.label}
              </button>
            ))}
          </div>

          {filteredMembers.length === 0 ? (
            <div className="af-inset p-8 text-center">
              <Search className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--af-gold)', opacity: 0.7 }} aria-hidden="true" />
              <p className="font-bold" style={{ color: '#c9d4ee' }}>
                {searchQuery
                  ? `No members match "${searchQuery}". Try a different name or tag.`
                  : 'This clan has no member data yet.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredMembers.map((member) => (
                <MemberCard key={member.playerTag} member={member} />
              ))}
            </div>
          )}
        </section>

        {clan.lastSyncedAt && (
          <p
            className="text-center text-sm font-bold mt-8"
            style={{ textShadow: '0 1px 0 rgba(20,28,51,.7)' }}
          >
            Last updated {formatRelativeTime(clan.lastSyncedAt)}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="af-home">
      <style>{THEME_CSS}</style>
      <main className="max-w-5xl mx-auto px-4 pt-10 pb-24" aria-busy={loading}>
        <button type="button" className="af-btn af-btn--plain mb-5" onClick={() => navigate(-1)}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back
        </button>
        {renderBody()}
      </main>
    </div>
  );
}

export default ClanProfilePage;