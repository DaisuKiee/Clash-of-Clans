import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Trophy,
  Award,
  Shield,
  Home,
  Hammer,
  Zap,
  Sparkles,
  Swords,
  ArrowLeft,
  Gift,
  Landmark,
} from 'lucide-react';
import apiService from '../services/api';
import { formatNumber, formatTag, formatRelativeTime } from '../utils/formatters';
import {
  getTroopIconUrls,
  getHeroIconUrls,
  getSpellIconUrls,
  getEquipmentIconUrls,
  getPetIconUrls,
  getTownHallIcon,
  handleImageFallback,
} from '../utils/clashkingAssets';

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

const ROLE_LABEL = {
  leader: 'Leader',
  coLeader: 'Co-leader',
  admin: 'Elder',
  member: 'Member',
};

const normTag = (t) => String(t || '').replace(/^#/, '').toUpperCase();

// The API lists pets inside `troops`, so split them out by name.
const PET_NAMES = new Set([
  'lassi', 'electroowl', 'mightyyak', 'unicorn', 'frosty', 'diggy',
  'poisonlizard', 'phoenix', 'spiritfox', 'angryjelly', 'sneezy', 'greedyraven',
]);
const isPet = (unit) => PET_NAMES.has(String(unit.name || '').toLowerCase().replace(/[^a-z]/g, ''));

const ICON_GETTERS = {
  hero: getHeroIconUrls,
  spell: getSpellIconUrls,
  equipment: getEquipmentIconUrls,
  pet: getPetIconUrls,
  troop: getTroopIconUrls,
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
    url('/assets/backgrounds/profilepage.jpg');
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
.af-btn--plain {
  background: linear-gradient(180deg, #5a6d9c, var(--af-panel));
  font-size: .95rem;
  padding: .35rem .9rem;
}

.af-chip {
  display: inline-block;
  font-weight: 800;
  font-size: .9rem;
  padding: .3rem .8rem;
  border-radius: 999px;
  border: 2px solid var(--af-panel-edge);
  background: var(--af-panel);
  color: #fff;
}
.af-chip--gold { background: linear-gradient(180deg, var(--af-gold), var(--af-gold-deep)); color: #3b2a14; }
.af-chip--league { background: #6a4fc2; }
.af-chip--leader { background: var(--af-gold); color: #3b2a14; }
.af-chip--coLeader { background: #b98cf0; color: #2a1747; }
.af-chip--admin { background: #6fc3ff; color: #0f2c4a; }
.af-chip--member { background: #5c6c93; }
button.af-chip { cursor: pointer; }
button.af-chip:hover { background: #4a5f92; }
button.af-chip:focus-visible { outline: 3px solid var(--af-gold); outline-offset: 2px; }

.af-stat { padding: .75rem .6rem; display: flex; align-items: center; gap: .6rem; }
.af-stat b {
  display: block;
  font-family: 'Lilita One', sans-serif;
  font-size: 1.5rem;
  line-height: 1.1;
  color: var(--af-gold);
  text-shadow: 0 2px 0 rgba(0,0,0,.5);
}
.af-stat span { font-size: .8rem; font-weight: 700; color: #c9d4ee; }

.af-unit {
  position: relative;
  padding: .5rem .4rem .6rem;
  text-align: center;
  background: rgba(10, 16, 34, .45);
  border: 2px solid var(--af-panel-edge);
  border-radius: 12px;
  box-shadow: inset 0 3px 6px rgba(0,0,0,.35);
}
.af-unit--max {
  border-color: var(--af-gold);
  background: linear-gradient(180deg, rgba(255,200,61,.22), rgba(10,16,34,.45));
  box-shadow: inset 0 3px 6px rgba(0,0,0,.35), 0 0 0 2px rgba(255,200,61,.25);
}
.af-unit img { width: 100%; height: 64px; object-fit: contain; }
.af-unit .af-level { font-family: 'Lilita One', sans-serif; font-size: 1rem; }
.af-unit--max .af-level { color: var(--af-gold); }
.af-unit .af-bar { height: 6px; border-radius: 999px; background: rgba(255,255,255,.15); overflow: hidden; margin: .25rem .3rem 0; }
.af-unit .af-bar > div { height: 100%; background: linear-gradient(180deg, var(--af-green), var(--af-green-deep)); }
.af-unit--max .af-bar > div { background: linear-gradient(180deg, var(--af-gold), var(--af-gold-deep)); }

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

function Stat({ icon: Icon, color, value, label }) {
  return (
    <div className="af-inset af-stat">
      <Icon className="w-7 h-7 shrink-0" style={{ color }} aria-hidden="true" />
      <div className="min-w-0">
        <b>{value == null ? '—' : formatNumber(value)}</b>
        <span>{label}</span>
      </div>
    </div>
  );
}

function UnitTile({ unit, type }) {
  const iconUrls = (ICON_GETTERS[type] || getTroopIconUrls)(unit.name);
  const level = unit.level || 0;
  const maxLevel = unit.maxLevel || level || 1;
  const isMax = level >= maxLevel;

  return (
    <div
      className={`af-unit ${isMax ? 'af-unit--max' : ''}`}
      title={`${unit.name}: level ${level} of ${maxLevel}`}
    >
      <img
        src={iconUrls[0]}
        alt=""
        loading="lazy"
        onError={(e) => handleImageFallback(e, iconUrls)}
      />
      <div className="text-xs font-bold truncate mt-1" style={{ color: '#e7ecf9' }}>
        {unit.name}
      </div>
      <div className="af-level">
        {level}/{maxLevel}
      </div>
      <div className="af-bar" aria-hidden="true">
        <div style={{ width: `${Math.min(100, (level / maxLevel) * 100)}%` }} />
      </div>
    </div>
  );
}

function UnitSection({ title, icon: Icon, units, type }) {
  if (!units || units.length === 0) return null;
  const maxed = units.filter((u) => u.level >= u.maxLevel).length;

  return (
    <section className="af-panel p-5 md:p-6 mb-6">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <h2 className="af-display text-2xl md:text-3xl flex items-center gap-2">
          <Icon className="w-6 h-6" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
          {title}
        </h2>
        <span className="af-chip af-chip--gold">
          {maxed}/{units.length} maxed
        </span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
        {units.map((unit, index) => (
          <UnitTile key={`${unit.name}-${index}`} unit={unit} type={type} />
        ))}
      </div>
    </section>
  );
}

function ProfileSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="af-panel p-6 mb-6 flex items-center gap-5">
        <div className="af-skel w-28 h-28 rounded-full" />
        <div className="flex-1 space-y-3">
          <div className="af-skel h-10 w-1/2" />
          <div className="af-skel h-5 w-1/4" />
          <div className="af-skel h-8 w-2/3" />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="af-skel h-16" />
        ))}
      </div>
      <div className="af-skel h-64" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function PlayerProfilePage() {
  const { tag } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [player, setPlayer] = useState(null);
  const [fallback, setFallback] = useState(null);
  const [copied, setCopied] = useState(false);

  const fetchPlayerData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getPlayerByTag(tag.replace(/^#/, ''));
      const playerDoc = response.data.data;
      setPlayer(playerDoc);
      setFallback(null);

      // Players that haven't had a full sync have no Town Hall, league or clan.
      // The clan's member list has those for everyone in the clan, so use it to fill in.
      if (!playerDoc?.cachedApiData?.townHallLevel) {
        try {
          const wanted = normTag(playerDoc?.playerTag || tag);
          const clansRes = await apiService.getClans({ isActive: true });
          for (const c of clansRes.data.data || []) {
            const m = (c.cachedApiData?.memberList || []).find((x) => normTag(x.tag) === wanted);
            if (m) {
              setFallback({
                ...m,
                clan: {
                  name: c.cachedApiData?.name || c.name,
                  tag: c.cachedApiData?.tag || c.clanTag,
                  badgeUrls: c.cachedApiData?.badgeUrls,
                },
              });
              break;
            }
          }
        } catch {
          /* the fallback is optional */
        }
      }
    } catch (err) {
      console.error('Error fetching player data:', err);
      setError(err.response?.data?.error || 'We could not load this player. Try again.');
    } finally {
      setLoading(false);
    }
  }, [tag]);

  useEffect(() => {
    fetchPlayerData();
  }, [fetchPlayerData]);

  const copyTag = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable: ignore */
    }
  };

  const backButton = (
    <button type="button" className="af-btn af-btn--plain mb-5" onClick={() => navigate(-1)}>
      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      Back
    </button>
  );

  const renderBody = () => {
    if (loading) return <ProfileSkeleton />;

    if (error || !player) {
      return (
        <div
          role="alert"
          className="af-panel af-pop p-6 text-center max-w-2xl mx-auto"
          style={{ background: 'linear-gradient(180deg, #b93a33, #7d1f1b)' }}
        >
          <p className="af-display text-2xl mb-1">{error ? "Couldn't load player" : 'Player not found'}</p>
          <p className="font-bold mb-4">
            {error || 'Check the player tag and try again.'}
          </p>
          {error && (
            <button type="button" className="af-btn" onClick={fetchPlayerData}>
              Try again
            </button>
          )}
        </div>
      );
    }

    const base = player.cachedApiData || {};
    const fb = fallback || {};
    const data = {
      ...fb,
      ...base,
      league: base.league || fb.league,
      leagueTier: base.leagueTier || fb.leagueTier,
      clan: base.clan || fb.clan,
    };
    const {
      name,
      tag: playerTag,
      townHallLevel,
      townHallWeaponLevel,
      expLevel,
      trophies,
      bestTrophies,
      warStars,
      attackWins,
      defenseWins,
      builderHallLevel,
      versusTrophies,
      bestVersusTrophies,
      donations,
      donationsReceived,
      clanCapitalContributions,
      clan,
      league,
      role,
      troops = [],
      heroes = [],
      spells = [],
      heroEquipment = [],
    } = data;

    // New league system sends `leagueTier`; older data sends `league`.
    const leagueData = data.leagueTier || league;
    const leagueIcon = leagueData?.iconUrls?.medium || leagueData?.iconUrls?.small;
    const homeHeroes = heroes.filter((h) => h.village === 'home');
    const builderHeroes = heroes.filter((h) => h.village === 'builderBase');
    const homeTroops = troops.filter((t) => t.village === 'home' && !isPet(t));
    const homePets = troops.filter((t) => t.village === 'home' && isPet(t));
    const homeSpells = spells.filter((s) => s.village === 'home');
    const hasBuilderBase = builderHallLevel || versusTrophies || builderHeroes.length > 0;
    const displayTag = formatTag(playerTag || player.playerTag);
    const hasArmy =
      homeHeroes.length + homeTroops.length + homePets.length + homeSpells.length + heroEquipment.length > 0;

    return (
      <div className="af-pop">
        {/* Header */}
        <section className="af-panel p-5 md:p-8 mb-6">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-5 md:gap-7">
            {leagueIcon && (
              <img
                src={leagueIcon}
                alt={leagueData?.name || ''}
                width={128}
                height={128}
                className="w-28 h-28 md:w-32 md:h-32 object-contain drop-shadow-[0_6px_0_rgba(20,28,51,.8)]"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            )}

            <div className="flex-1 min-w-0 text-center md:text-left">
              <h1 className="af-display text-4xl md:text-5xl break-words mb-2">{name || player.name}</h1>

              <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-4">
                <button
                  type="button"
                  className="af-chip"
                  onClick={() => copyTag(displayTag)}
                  aria-label={`Copy player tag ${displayTag}`}
                >
                  {copied ? 'Copied!' : displayTag}
                </button>
                <span className="af-chip af-chip--gold">XP {expLevel || 0}</span>
                {leagueData?.name && <span className="af-chip af-chip--league">{leagueData.name}</span>}
                {role && clan && (
                  <span className={`af-chip af-chip--${role}`}>{ROLE_LABEL[role] || role}</span>
                )}
              </div>

              {clan?.tag && (
                <div className="af-inset inline-flex items-center gap-3 px-3 py-2">
                  {clan.badgeUrls?.small && (
                    <img
                      src={clan.badgeUrls.small}
                      alt=""
                      width={32}
                      height={32}
                      className="w-8 h-8"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <div className="text-left">
                    <div className="font-extrabold" style={{ color: '#ffe08a' }}>
                      {clan.name}
                    </div>
                    <div className="text-xs font-bold" style={{ color: '#c9d4ee' }}>
                      {clan.tag}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {townHallLevel && (
              <div className="af-inset px-4 py-3 text-center shrink-0">
                <img
                  src={getTownHallIcon(townHallLevel)}
                  alt=""
                  width={64}
                  height={64}
                  className="w-16 h-16 mx-auto"
                  onError={(e) => {
                    e.currentTarget.style.visibility = 'hidden';
                  }}
                />
                <div className="af-display text-xl" style={{ color: 'var(--af-gold)', textShadow: 'none' }}>
                  Town Hall {townHallLevel}
                </div>
                {townHallWeaponLevel ? (
                  <div className="text-xs font-bold" style={{ color: '#c9d4ee' }}>
                    Weapon level {townHallWeaponLevel}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </section>

        {/* Stats */}
        <section className="af-panel p-5 md:p-6 mb-6">
          <h2 className="af-display text-2xl md:text-3xl flex items-center gap-2 mb-4">
            <Trophy className="w-6 h-6" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
            Player stats
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Stat icon={Trophy} color="#ffc83d" value={trophies} label="Trophies" />
            <Stat icon={Award} color="#ffe27a" value={bestTrophies} label="Best trophies" />
            <Stat icon={Swords} color="#ff9f43" value={warStars} label="War stars" />
            <Stat icon={Swords} color="#ff7a70" value={attackWins} label="Attack wins" />
            <Stat icon={Gift} color="#8ed12e" value={donations} label="Donated" />
            <Stat icon={Gift} color="#6fc3ff" value={donationsReceived} label="Received" />
            <Stat icon={Landmark} color="#ffc83d" value={clanCapitalContributions} label="Capital gold" />
            <Stat icon={Shield} color="#b98cf0" value={defenseWins} label="Defense wins" />
          </div>
        </section>

        {/* Home village */}
        <h2 className="af-display text-3xl md:text-4xl flex items-center gap-2 mb-4 mt-10">
          <Home className="w-7 h-7" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
          Home village
        </h2>
        {!hasArmy && (
          <div className="af-panel p-5 md:p-6 mb-6 text-center">
            <Sparkles className="w-10 h-10 mx-auto mb-2" style={{ color: 'var(--af-gold)', opacity: 0.7 }} aria-hidden="true" />
            <p className="af-display text-xl mb-1">Army details not synced yet</p>
            <p className="font-bold" style={{ color: '#c9d4ee' }}>
              Heroes, troops and spells will appear here after this player&apos;s next full sync.
            </p>
          </div>
        )}
        <UnitSection title="Heroes" icon={Sparkles} units={homeHeroes} type="hero" />
        <UnitSection title="Troops" icon={Swords} units={homeTroops} type="troop" />
        <UnitSection title="Pets" icon={Shield} units={homePets} type="pet" />
        <UnitSection title="Spells" icon={Zap} units={homeSpells} type="spell" />
        <UnitSection title="Hero equipment" icon={Award} units={heroEquipment} type="equipment" />

        {/* Builder base */}
        {hasBuilderBase && (
          <>
            <h2 className="af-display text-3xl md:text-4xl flex items-center gap-2 mb-4 mt-10">
              <Hammer className="w-7 h-7" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
              Builder base
            </h2>
            <section className="af-panel p-5 md:p-6 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Stat icon={Home} color="#6fc3ff" value={builderHallLevel} label="Builder Hall" />
                <Stat icon={Trophy} color="#ffc83d" value={versusTrophies} label="Builder trophies" />
                <Stat icon={Award} color="#ffe27a" value={bestVersusTrophies} label="Best builder trophies" />
              </div>
            </section>
            <UnitSection title="Builder heroes" icon={Sparkles} units={builderHeroes} type="hero" />
          </>
        )}

        {player.lastSyncedAt && (
          <p
            className="text-center text-sm font-bold mt-8"
            style={{ textShadow: '0 1px 0 rgba(20,28,51,.7)' }}
          >
            Last updated {formatRelativeTime(player.lastSyncedAt)}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="af-home">
      <style>{THEME_CSS}</style>
      <main className="max-w-5xl mx-auto px-4 pt-10 pb-24" aria-busy={loading}>
        {backButton}
        {renderBody()}
      </main>
    </div>
  );
}

export default PlayerProfilePage;