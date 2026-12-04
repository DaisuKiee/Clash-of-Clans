import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Swords, Clock, Target, Star, Flame, Trophy, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
import apiService from '../services/api';
import { formatNumber, formatPercentage, getWarStateDisplay, getWarTimeRemaining } from '../utils/formatters';
import { getClanBadge, getTownHallImage, handleImageError } from '../utils/assetMapper';

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

const PREVIEW_COUNT = 6;

const STATE_PILL = {
  preparation: 'af-pill--prep',
  inWar: 'af-pill--live',
  warEnded: 'af-pill--ended',
  ended: 'af-pill--ended',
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
  --af-red: #e5483f;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff;
  min-height: 100vh;
  background:
    linear-gradient(180deg, rgba(20,40,14,.72), rgba(16,32,10,.82) 60%, rgba(12,26,8,.9)),
    url('/assets/backgrounds/warpage.jpg');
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
.af-panel--ours { border-color: #8a5a10; box-shadow: inset 0 2px 0 rgba(255,255,255,.18), 0 6px 0 #8a5a10, 0 14px 24px rgba(0,0,0,.25); }
.af-inset {
  background: rgba(10, 16, 34, .45);
  border: 2px solid var(--af-panel-edge);
  border-radius: 12px;
  box-shadow: inset 0 3px 6px rgba(0,0,0,.35);
}
.af-inset--ours { border-color: var(--af-gold); }

.af-btn {
  display: inline-flex;
  align-items: center;
  gap: .4rem;
  font-family: 'Lilita One', sans-serif;
  font-size: .95rem;
  color: #fff;
  padding: .35rem .9rem;
  border: 4px solid var(--af-panel-edge);
  border-radius: 12px;
  background: linear-gradient(180deg, #5a6d9c, var(--af-panel));
  box-shadow: inset 0 3px 0 rgba(255,255,255,.35), 0 5px 0 var(--af-panel-edge);
  text-shadow: 0 2px 0 rgba(0,0,0,.45);
  cursor: pointer;
  transition: transform .08s, box-shadow .08s, filter .15s;
}
.af-btn:hover { filter: brightness(1.1); }
.af-btn:active { transform: translateY(4px); box-shadow: inset 0 3px 0 rgba(255,255,255,.35), 0 1px 0 var(--af-panel-edge); }
.af-btn:focus-visible { outline: 4px solid #fff; outline-offset: 2px; }
.af-btn--green { background: linear-gradient(180deg, var(--af-green), var(--af-green-deep)); font-size: 1.1rem; padding: .5rem 1.25rem; }

.af-chip {
  display: inline-flex;
  align-items: center;
  gap: .3rem;
  font-weight: 800;
  font-size: .85rem;
  padding: .25rem .7rem;
  border-radius: 999px;
  border: 2px solid var(--af-panel-edge);
  background: var(--af-panel);
  color: #fff;
}
.af-chip--gold { background: linear-gradient(180deg, var(--af-gold), var(--af-gold-deep)); color: #3b2a14; }
.af-pill { display: inline-block; font-weight: 800; padding: .25rem .9rem; border-radius: 999px; border: 2px solid var(--af-panel-edge); }
.af-pill--prep { background: #d99a1c; color: #2c1d00; }
.af-pill--live { background: var(--af-red); }
.af-pill--ended { background: #5c6c93; }
.af-pill--other { background: var(--af-panel); }

.af-stat { padding: .75rem .6rem; text-align: center; }
.af-stat b {
  display: block;
  font-family: 'Lilita One', sans-serif;
  font-size: 1.6rem;
  line-height: 1.1;
  color: var(--af-gold);
  text-shadow: 0 2px 0 rgba(0,0,0,.5);
}
.af-stat span { font-size: .8rem; font-weight: 700; color: #c9d4ee; }

.af-score {
  font-family: 'Lilita One', sans-serif;
  font-size: clamp(2.2rem, 8vw, 3.5rem);
  line-height: 1;
  text-shadow: 0 3px 0 rgba(0,0,0,.5);
}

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

function Badge({ badgeUrls, name, size = 80 }) {
  return (
    <img
      src={getClanBadge(badgeUrls)}
      alt={name ? `${name} badge` : ''}
      width={size}
      height={size}
      className="mx-auto object-contain drop-shadow-[0_4px_0_rgba(20,28,51,.8)]"
      style={{ width: size, height: size }}
      onError={(e) => handleImageError(e, 'general')}
    />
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

function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="af-panel p-8 text-center">
      <Icon className="w-14 h-14 mx-auto mb-3" style={{ color: 'var(--af-gold)', opacity: 0.7 }} aria-hidden="true" />
      <h3 className="af-display text-2xl mb-1">{title}</h3>
      <p className="font-bold" style={{ color: '#c9d4ee' }}>{children}</p>
    </div>
  );
}

function SideCard({ side, ours, extraLabel, extraValue }) {
  return (
    <div className={`af-panel ${ours ? 'af-panel--ours' : ''} p-5 md:p-6`}>
      <div className="text-center mb-4">
        <Badge badgeUrls={side?.badgeUrls} name={side?.name} />
        <h3 className="af-display text-2xl mt-2 break-words">{side?.name}</h3>
        <p className="text-sm font-bold" style={{ color: '#c9d4ee' }}>{side?.tag}</p>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="af-inset af-stat">
          <Star className="w-5 h-5 mx-auto mb-1" style={{ color: '#ffd45e' }} aria-hidden="true" />
          <b>{side?.stars || 0}</b>
          <span>Stars</span>
        </div>
        <div className="af-inset af-stat">
          <Flame className="w-5 h-5 mx-auto mb-1" style={{ color: '#ff9f43' }} aria-hidden="true" />
          <b>{formatPercentage(side?.destructionPercentage || 0)}</b>
          <span>Destruction</span>
        </div>
        <div className="af-inset af-stat">
          <Target className="w-5 h-5 mx-auto mb-1" style={{ color: '#ff7a70' }} aria-hidden="true" />
          <b>{side?.attacks || 0}</b>
          <span>Attacks</span>
        </div>
      </div>

      <div className="af-inset af-stat">
        <b style={{ fontSize: '1.25rem' }}>{extraValue}</b>
        <span>{extraLabel}</span>
      </div>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="af-skel h-24 mb-6" />
      <div className="af-skel h-24 mb-6" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="af-skel h-72" />
        <div className="af-skel h-72" />
      </div>
      <div className="af-skel h-64" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function ClanWarPage() {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [clan, setClan] = useState(null);
  const [warData, setWarData] = useState(null);
  const [cwlData, setCwlData] = useState(null);
  const [showAllMembers, setShowAllMembers] = useState(false);

  const fetchWarData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const clanResponse = await apiService.getClanBySlug(slug);
      setClan(clanResponse.data.data);

      // War and CWL are optional: a clan that isn't in one simply has no data.
      const [warResult, cwlResult] = await Promise.allSettled([
        apiService.getClanWar(slug),
        apiService.getClanWarLeague(slug),
      ]);
      setWarData(warResult.status === 'fulfilled' ? warResult.value.data.data : null);
      setCwlData(cwlResult.status === 'fulfilled' ? cwlResult.value.data.data : null);
    } catch (err) {
      console.error('Error fetching war data:', err);
      setError(err.response?.data?.error || 'We could not load the war data. Try again.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchWarData();
  }, [fetchWarData]);

  const renderBody = () => {
    if (loading) return <PageSkeleton />;

    if (error || !clan) {
      return (
        <div
          role="alert"
          className="af-panel af-pop p-6 text-center max-w-2xl mx-auto"
          style={{ background: 'linear-gradient(180deg, #b93a33, #7d1f1b)' }}
        >
          <p className="af-display text-2xl mb-1">{error ? "Couldn't load wars" : 'Clan not found'}</p>
          <p className="font-bold mb-4">{error || 'Check the link and try again.'}</p>
          {error && (
            <button type="button" className="af-btn af-btn--green" onClick={fetchWarData}>
              Try again
            </button>
          )}
        </div>
      );
    }

    const data = clan.cachedApiData || {};
    const isWarActive = warData && warData.state && warData.state !== 'notInWar';
    const isCwlActive = cwlData && ['preparation', 'inWar'].includes(cwlData.state);

    const ourStars = warData?.clan?.stars || 0;
    const theirStars = warData?.opponent?.stars || 0;
    const ourDestruction = warData?.clan?.destructionPercentage || 0;
    const theirDestruction = warData?.opponent?.destructionPercentage || 0;
    const weLead = ourStars > theirStars || (ourStars === theirStars && ourDestruction > theirDestruction);
    const theyLead = theirStars > ourStars || (ourStars === theirStars && theirDestruction > ourDestruction);

    const lineup = warData?.clan?.members || [];
    const visibleLineup = showAllMembers ? lineup : lineup.slice(0, PREVIEW_COUNT);

    return (
      <div className="af-pop space-y-10">
        {/* Current war */}
        <section>
          <SectionTitle icon={Swords}>Current war</SectionTitle>

          {isWarActive ? (
            <>
              <div className="af-panel p-5 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-sm font-bold" style={{ color: '#c9d4ee' }}>War state</p>
                  <span className={`af-pill ${STATE_PILL[warData.state] || 'af-pill--other'} af-display text-xl`} style={{ textShadow: 'none' }}>
                    {getWarStateDisplay(warData.state)}
                  </span>
                </div>
                {warData.endTime && (
                  <div className="flex items-center gap-3">
                    <Clock className="w-7 h-7" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                    <div>
                      <p className="text-sm font-bold" style={{ color: '#c9d4ee' }}>Time remaining</p>
                      <p className="af-display text-2xl" style={{ color: 'var(--af-gold)', textShadow: 'none' }}>
                        {getWarTimeRemaining(warData.endTime)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Scoreboard */}
              <div className="af-panel p-5 md:p-6 mb-6">
                <div className="flex items-center justify-center gap-4 md:gap-8">
                  <div className="text-center">
                    <div className="af-score" style={{ color: weLead ? 'var(--af-green)' : '#fff' }}>{ourStars}</div>
                    <div className="text-sm font-bold" style={{ color: '#c9d4ee' }}>Our stars</div>
                  </div>
                  <div className="af-display text-3xl" style={{ color: 'var(--af-gold)' }}>VS</div>
                  <div className="text-center">
                    <div className="af-score" style={{ color: theyLead ? '#ff7a70' : '#fff' }}>{theirStars}</div>
                    <div className="text-sm font-bold" style={{ color: '#c9d4ee' }}>Their stars</div>
                  </div>
                </div>
                {(weLead || theyLead) && (
                  <p className="text-center mt-3">
                    <span className="af-chip af-chip--gold">{weLead ? 'We are leading' : 'Opponent is leading'}</span>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <SideCard
                  side={warData.clan}
                  ours
                  extraLabel="Team size"
                  extraValue={`${warData.teamSize} vs ${warData.teamSize}`}
                />
                <SideCard
                  side={warData.opponent}
                  extraLabel="Clan level"
                  extraValue={warData.opponent?.clanLevel || 'N/A'}
                />
              </div>

              {/* Lineup */}
              {lineup.length > 0 && (
                <div className="af-panel p-5 md:p-6">
                  <h3 className="af-display text-2xl mb-4">War lineup ({lineup.length})</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {visibleLineup.map((member, index) => {
                      const attacks = member.attacks || [];
                      const stars = attacks.reduce((sum, atk) => sum + (atk.stars || 0), 0);
                      return (
                        <div key={member.tag || index} className="af-inset p-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="af-display text-lg w-9 text-center" style={{ color: 'var(--af-gold)', textShadow: 'none' }}>
                              #{member.mapPosition}
                            </span>
                            <img
                              src={getTownHallImage(member.townhallLevel)}
                              alt=""
                              width={36}
                              height={36}
                              className="w-9 h-9 shrink-0"
                              onError={(e) => handleImageError(e, 'building')}
                            />
                            <div className="min-w-0">
                              <p className="font-extrabold truncate" style={{ color: '#ffe08a' }}>{member.name}</p>
                              <p className="text-xs font-bold" style={{ color: '#c9d4ee' }}>TH {member.townhallLevel}</p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            {attacks.length > 0 ? (
                              <>
                                <p className="text-sm font-extrabold" style={{ color: 'var(--af-green)' }}>
                                  {attacks.length} attack{attacks.length > 1 ? 's' : ''}
                                </p>
                                <p className="text-xs font-bold flex items-center justify-end gap-1" style={{ color: '#ffd45e' }}>
                                  {stars} <Star className="w-3 h-3" aria-hidden="true" />
                                </p>
                              </>
                            ) : (
                              <p className="text-sm font-bold" style={{ color: '#9aa7c7' }}>No attacks</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {lineup.length > PREVIEW_COUNT && (
                    <div className="text-center mt-4">
                      <button type="button" className="af-btn" onClick={() => setShowAllMembers((v) => !v)} aria-expanded={showAllMembers}>
                        {showAllMembers ? (
                          <>
                            <ChevronUp className="w-4 h-4" aria-hidden="true" /> Show fewer
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4" aria-hidden="true" /> Show all {lineup.length}
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <EmptyState icon={Swords} title="No active war">
              This clan isn&apos;t in a war right now. Check back when the next war starts.
            </EmptyState>
          )}
        </section>

        {/* CWL */}
        <section>
          <SectionTitle icon={Trophy}>Clan War League</SectionTitle>

          {isCwlActive ? (
            <div className="space-y-6">
              <div className="af-panel p-5 md:p-6">
                {cwlData.season && (
                  <h3 className="af-display text-2xl text-center mb-4" style={{ color: 'var(--af-gold)' }}>
                    {cwlData.season}
                  </h3>
                )}
                {cwlData.clans?.length > 0 && (
                  <div className="space-y-2">
                    {cwlData.clans.map((cwlClan, index) => {
                      const isOurs = cwlClan.tag === clan.clanTag;
                      return (
                        <div
                          key={cwlClan.tag || index}
                          className={`af-inset ${isOurs ? 'af-inset--ours' : ''} p-3 flex items-center justify-between gap-3`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="af-display text-xl w-9" style={{ color: 'var(--af-gold)', textShadow: 'none' }}>
                              #{index + 1}
                            </span>
                            <img
                              src={getClanBadge(cwlClan.badgeUrls)}
                              alt=""
                              width={40}
                              height={40}
                              className="w-10 h-10 shrink-0"
                              onError={(e) => handleImageError(e, 'general')}
                            />
                            <div className="min-w-0">
                              <p className="font-extrabold truncate" style={{ color: '#ffe08a' }}>
                                {cwlClan.name}
                                {isOurs && <span className="af-chip af-chip--gold ml-2">Us</span>}
                              </p>
                              <p className="text-xs font-bold" style={{ color: '#c9d4ee' }}>{cwlClan.tag}</p>
                            </div>
                          </div>
                          <p className="text-sm font-bold shrink-0" style={{ color: '#c9d4ee' }}>
                            Level {cwlClan.clanLevel}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {cwlData.rounds?.length > 0 && (
                <div className="af-panel p-5 md:p-6">
                  <h3 className="af-display text-2xl mb-4">War rounds</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {cwlData.rounds.map((round, roundIndex) => (
                      <div key={roundIndex} className="af-inset af-stat">
                        <b>Round {roundIndex + 1}</b>
                        <span>
                          {round.warTags?.length
                            ? `${round.warTags.length} war${round.warTags.length > 1 ? 's' : ''}`
                            : 'Not started'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <EmptyState icon={Trophy} title="No active CWL">
              This clan isn&apos;t in a Clan War League right now.
            </EmptyState>
          )}
        </section>

        {/* War stats */}
        <section>
          <SectionTitle icon={Swords}>War statistics</SectionTitle>
          <div className="af-panel p-5 md:p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="af-inset af-stat">
                <b style={{ color: 'var(--af-green)' }}>{formatNumber(data.warWins || 0)}</b>
                <span>War wins</span>
              </div>
              <div className="af-inset af-stat">
                <b style={{ color: '#ff7a70' }}>{formatNumber(data.warLosses || 0)}</b>
                <span>War losses</span>
              </div>
              <div className="af-inset af-stat">
                <b>{formatNumber(data.warTies || 0)}</b>
                <span>War ties</span>
              </div>
              <div className="af-inset af-stat">
                <b>{data.warWinStreak || 0}</b>
                <span>Win streak</span>
              </div>
            </div>

            {data.warLeague && (
              <div className="af-inset mt-3 p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold" style={{ color: '#c9d4ee' }}>War league</p>
                  <p className="af-display text-2xl" style={{ color: 'var(--af-gold)', textShadow: 'none' }}>
                    {data.warLeague.name}
                  </p>
                </div>
                <Trophy className="w-10 h-10" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
              </div>
            )}
          </div>
        </section>
      </div>
    );
  };

  return (
    <div className="af-home">
      <style>{THEME_CSS}</style>
      <main className="max-w-5xl mx-auto px-4 pt-10 pb-24" aria-busy={loading}>
        <Link to={`/clans/${slug}`} className="af-btn mb-5">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {clan ? clan.name : 'Back to clan'}
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
          <h1
            className="af-display"
            style={{ fontSize: 'clamp(2.4rem, 7vw, 4rem)', lineHeight: 1, color: 'var(--af-gold)' }}
          >
            Clan wars
          </h1>
          <Link to={`/clans/${slug}/war/opponent`} className="af-btn af-btn--green">
            <Target className="w-5 h-5" aria-hidden="true" />
            Scout opponent
          </Link>
        </div>

        {renderBody()}
      </main>
    </div>
  );
}

export default ClanWarPage;