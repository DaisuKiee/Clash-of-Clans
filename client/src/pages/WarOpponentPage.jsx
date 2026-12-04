import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Shield, Swords, Star, BarChart3, ArrowLeft, Target, Trophy } from 'lucide-react';
import apiService from '../services/api';
import { formatPercentage, getWarStateDisplay } from '../utils/formatters';
import { getClanBadge, handleImageError } from '../utils/assetMapper';
import { getTownHallIcon } from '../utils/clashkingAssets';

/* ------------------------------------------------------------------ */
/*  Theme — Clash-style war map                                        */
/* ------------------------------------------------------------------ */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800&display=swap');

.af-war {
  --af-gold: #ffc83d;
  --af-gold-deep: #e58b12;
  --af-green: #8ed12e;
  --af-green-deep: #4c9a12;
  --af-red: #e5483f;
  --af-wood: #6b4a1e;
  --af-wood-dark: #3f2a10;
  --af-stone: #8f8f93;
  --af-stone-dark: #5c5c60;
  --af-edge: #141c33;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff;
  min-height: 100vh;
  /* war field background image with a dark overlay for legibility */
  background:
    linear-gradient(180deg, rgba(20,40,14,.72), rgba(16,32,10,.82) 60%, rgba(12,26,8,.9)),
    url('/assets/backgrounds/waropponent.jpg');
  background-size: cover, cover;
  background-position: center, center;
  background-attachment: fixed, fixed;
}
.af-war .af-display {
  font-family: 'Lilita One', 'Nunito', sans-serif;
  letter-spacing: .02em;
  text-shadow: -2px -2px 0 var(--af-edge), 2px -2px 0 var(--af-edge), -2px 2px 0 var(--af-edge), 2px 2px 0 var(--af-edge), 0 4px 0 var(--af-edge);
}

/* ---- Scoreboard banner ---- */
.af-board {
  background: linear-gradient(180deg, #7a5422, var(--af-wood-dark));
  border: 5px solid #241705;
  border-radius: 18px;
  box-shadow: inset 0 3px 0 rgba(255,255,255,.18), 0 8px 0 #241705, 0 16px 26px rgba(0,0,0,.35);
  padding: .9rem 1rem;
}
.af-sidename { font-family: 'Lilita One', sans-serif; font-size: clamp(1.1rem, 3.5vw, 1.9rem); line-height: 1; }
.af-lvl {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 34px; height: 34px; padding: 0 .4rem;
  font-family: 'Lilita One', sans-serif; font-size: 1rem; color: #fff;
  background: radial-gradient(circle at 50% 35%, #7b57c9, #3d2a73);
  border: 3px solid var(--af-edge); border-radius: 10px;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.3);
}
.af-crest { width: 46px; height: 46px; object-fit: contain; flex-shrink: 0; filter: drop-shadow(0 3px 0 rgba(0,0,0,.45)); }
.af-starbig { display: inline-flex; align-items: center; gap: .3rem; font-family: 'Lilita One', sans-serif; font-size: 1.5rem; color: #fff; text-shadow: 0 2px 0 rgba(0,0,0,.5); }

.af-atkbar { position: relative; height: 20px; border-radius: 999px; background: rgba(0,0,0,.4); border: 2px solid #241705; overflow: hidden; box-shadow: inset 0 2px 4px rgba(0,0,0,.5); }
.af-atkbar > i { position: absolute; inset: 0; border-radius: 999px; background: linear-gradient(180deg, #ffd45e, var(--af-gold-deep)); }
.af-atkbar > span { position: relative; display: block; text-align: center; font-weight: 800; font-size: .75rem; line-height: 20px; text-shadow: 0 1px 1px rgba(0,0,0,.6); }

.af-sign {
  background: linear-gradient(180deg, #8a5e26, var(--af-wood-dark));
  border: 4px solid #241705; border-radius: 12px; padding: .4rem .6rem; text-align: center;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.18), 0 4px 0 #241705;
  min-width: 120px;
}

/* ---- War map ---- */
.af-map { position: relative; }
.af-maprow {
  display: grid;
  grid-template-columns: 1fr 46px 1fr;
  align-items: center;
  gap: .25rem;
}
.af-wall {
  align-self: stretch;
  background:
    linear-gradient(180deg, rgba(255,255,255,.12), transparent 40%),
    repeating-linear-gradient(0deg, var(--af-stone-dark) 0 10px, var(--af-stone) 10px 12px),
    linear-gradient(90deg, #6d6d71, #4f4f53);
  border-left: 2px solid #35353a; border-right: 2px solid #35353a;
  display: flex; align-items: center; justify-content: center;
}
.af-wallnum {
  font-family: 'Lilita One', sans-serif; font-size: 1rem; color: #fff;
  width: 30px; height: 30px; display: flex; align-items: center; justify-content: center;
  background: radial-gradient(circle at 50% 35%, #ffd45e, var(--af-gold-deep));
  color: #3b2a14; border: 3px solid var(--af-edge); border-radius: 50%;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.5), 0 2px 0 var(--af-edge);
}
.af-maprow:first-child .af-wall { border-top-left-radius: 8px; border-top-right-radius: 8px; }
.af-maprow:last-child .af-wall { border-bottom-left-radius: 8px; border-bottom-right-radius: 8px; }

.af-base {
  display: flex; align-items: center; gap: .5rem; padding: .4rem .55rem; margin: .18rem 0;
  background: rgba(10, 30, 8, .32);
  border: 2px solid rgba(0,0,0,.35); border-radius: 12px;
}
.af-base--left { flex-direction: row-reverse; text-align: right; }
.af-base--them { border-color: rgba(229,72,63,.55); }
.af-base--ours { border-color: rgba(255,200,61,.55); }
.af-base img.af-th { width: 42px; height: 42px; object-fit: contain; filter: drop-shadow(0 3px 0 rgba(0,0,0,.4)); flex-shrink: 0; }
.af-base .af-bname { font-weight: 800; font-size: .9rem; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.6); line-height: 1.1; }
.af-base .af-bsub { font-size: .72rem; font-weight: 700; color: #d7e7c8; }

/* stars above a base */
.af-stars { display: inline-flex; gap: 1px; }
.af-stars svg { filter: drop-shadow(0 1px 0 rgba(0,0,0,.5)); }

.af-chip { display: inline-flex; align-items: center; gap: .3rem; font-weight: 800; font-size: .72rem; padding: .12rem .5rem; border-radius: 999px; border: 2px solid var(--af-edge); }
.af-chip--heavy { background: linear-gradient(180deg, #e5695f, #b4352c); }
.af-chip--light { background: linear-gradient(180deg, var(--af-green), var(--af-green-deep)); }

/* reused bits */
.af-panel { background: linear-gradient(180deg, #34456b, #243252); border: 4px solid var(--af-edge); border-radius: 18px; box-shadow: inset 0 2px 0 rgba(255,255,255,.18), 0 6px 0 var(--af-edge), 0 14px 24px rgba(0,0,0,.25); }
.af-inset { background: rgba(10,16,34,.45); border: 2px solid var(--af-edge); border-radius: 12px; }
.af-stat { padding: .6rem; text-align: center; }
.af-stat b { display: block; font-family: 'Lilita One', sans-serif; font-size: 1.5rem; color: var(--af-gold); text-shadow: 0 2px 0 rgba(0,0,0,.5); }
.af-stat span { font-size: .75rem; font-weight: 700; color: #c9d4ee; }
.af-thbar { height: 14px; border-radius: 999px; background: rgba(0,0,0,.3); overflow: hidden; border: 1px solid var(--af-edge); }
.af-thbar > i { display: block; height: 100%; }
.af-thbar--ours > i { background: linear-gradient(90deg, var(--af-gold), var(--af-gold-deep)); }
.af-thbar--them > i { background: linear-gradient(90deg, #e5695f, #b4352c); }

.af-btn {
  display: inline-flex; align-items: center; gap: .4rem; font-family: 'Lilita One', sans-serif; font-size: .95rem; color: #fff;
  padding: .35rem .9rem; border: 4px solid var(--af-edge); border-radius: 12px;
  background: linear-gradient(180deg, #5a6d9c, #34456b);
  box-shadow: inset 0 3px 0 rgba(255,255,255,.35), 0 5px 0 var(--af-edge);
  text-shadow: 0 2px 0 rgba(0,0,0,.45); cursor: pointer; transition: filter .15s;
}
.af-btn:hover { filter: brightness(1.1); }
.af-btn--green { background: linear-gradient(180deg, var(--af-green), var(--af-green-deep)); }

/* ---- Page hero header ---- */
.af-hero {
  position: relative;
  display: flex; align-items: center; gap: 1rem;
  padding: 1rem 1.2rem;
  background:
    radial-gradient(120% 140% at 0% 0%, rgba(255,200,61,.18), transparent 55%),
    linear-gradient(180deg, #7a5422, var(--af-wood-dark));
  border: 5px solid #241705; border-radius: 20px;
  box-shadow: inset 0 3px 0 rgba(255,255,255,.18), 0 8px 0 #241705, 0 16px 26px rgba(0,0,0,.35);
  overflow: hidden;
}
.af-hero::after {
  content: ''; position: absolute; right: -40px; top: 50%; transform: translateY(-50%);
  width: 200px; height: 200px; opacity: .08; pointer-events: none;
  background: var(--hero-badge) center/contain no-repeat;
}
.af-hero-crest {
  width: 76px; height: 76px; flex-shrink: 0; object-fit: contain;
  filter: drop-shadow(0 4px 0 rgba(0,0,0,.45));
}
.af-hero-crest-wrap {
  display: flex; align-items: center; justify-content: center;
  width: 92px; height: 92px; flex-shrink: 0; border-radius: 16px;
  background: radial-gradient(circle at 50% 35%, rgba(255,200,61,.3), rgba(0,0,0,.25));
  border: 3px solid #241705; box-shadow: inset 0 2px 0 rgba(255,255,255,.2);
}
.af-hero-kicker {
  display: inline-flex; align-items: center; gap: .35rem;
  font-weight: 800; font-size: .72rem; letter-spacing: .12em; text-transform: uppercase;
  color: #ffd45e;
}
.af-hero-title {
  font-family: 'Lilita One', sans-serif; line-height: 1;
  font-size: clamp(1.6rem, 5.5vw, 2.8rem); color: #fff;
  text-shadow: -2px -2px 0 var(--af-edge), 2px -2px 0 var(--af-edge), -2px 2px 0 var(--af-edge), 2px 2px 0 var(--af-edge), 0 4px 0 var(--af-edge);
}
.af-hero-sub { font-weight: 700; font-size: .82rem; color: #ecd9b0; margin-top: .25rem; }

@keyframes af-shimmer { 100% { transform: translateX(100%); } }
.af-skel { position: relative; overflow: hidden; background: rgba(255,255,255,.14); border-radius: 10px; }
.af-skel::after { content: ''; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, rgba(255,255,255,.3), transparent); animation: af-shimmer 1.2s infinite; }
@keyframes af-pop { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.af-pop { animation: af-pop .35s ease-out both; }
@media (prefers-reduced-motion: reduce) { .af-pop, .af-skel::after { animation: none; } }

/* ---- Mobile: tighten the dense war map & scoreboard so two sides still fit ---- */
@media (max-width: 640px) {
  .af-board { padding: .7rem .6rem; }
  .af-crest { width: 34px; height: 34px; }
  .af-sidename { font-size: clamp(.85rem, 4vw, 1.1rem); }
  .af-sign { min-width: 84px; padding: .3rem .4rem; }
  .af-starbig { font-size: 1.1rem; }
  .af-maprow { grid-template-columns: 1fr 26px 1fr; gap: .12rem; }
  .af-wallnum { width: 24px; height: 24px; font-size: .78rem; border-width: 2px; }
  .af-base { padding: .3rem .35rem; gap: .35rem; }
  .af-base img.af-th { width: 32px; height: 32px; }
  .af-base .af-bname { font-size: .78rem; }
  .af-base .af-bsub { font-size: .64rem; }
  .af-chip { font-size: .62rem; padding: .1rem .4rem; }
  .af-hero { padding: .8rem; gap: .7rem; }
  .af-hero-crest-wrap { width: 64px; height: 64px; }
  .af-hero-crest { width: 52px; height: 52px; }
}
@media (max-width: 380px) {
  .af-maprow { grid-template-columns: 1fr 20px 1fr; }
  .af-base img.af-th { width: 26px; height: 26px; }
  .af-base .af-bname { font-size: .72rem; }
}
`;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const byMapPosition = (a, b) => (a.mapPosition || 0) - (b.mapPosition || 0);

// Best stars earned ON a base (CoC shows these above each base on the war map).
const bestStarsAgainst = (member) => member?.bestOpponentAttack?.stars ?? 0;
const bestDestructionAgainst = (member) => member?.bestOpponentAttack?.destructionPercentage ?? 0;

const thComposition = (members = []) => {
  const counts = {};
  members.forEach((m) => {
    const th = m.townhallLevel || 0;
    counts[th] = (counts[th] || 0) + 1;
  });
  return counts;
};
const averageTh = (members = []) =>
  members.length ? members.reduce((s, m) => s + (m.townhallLevel || 0), 0) / members.length : 0;

const normTag = (t) => String(t || '').replace(/^#/, '').toUpperCase();

// CoC timestamps look like "20231225T100000.000Z" — not valid Date input.
// Convert to ISO before parsing.
const parseCocTime = (t) => {
  if (!t) return null;
  const m = String(t).match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})\.(\d{3})Z$/);
  const d = m ? new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}.${m[7]}Z`) : new Date(t);
  return Number.isNaN(d.getTime()) ? null : d;
};

const timeRemaining = (t) => {
  const end = parseCocTime(t);
  if (!end) return '—';
  const diff = end.getTime() - Date.now();
  if (diff <= 0) return 'Ended';
  const h = Math.floor(diff / 3600000);
  const mm = Math.floor((diff % 3600000) / 60000);
  return h > 0 ? `${h}h ${mm}m` : `${mm}m`;
};

// Resolve a member's attacks into readable targets using the opposing side's
// tag -> { name, rank } index.
const resolveAttacks = (member, targetsIndex) =>
  (member?.attacks || []).map((a) => {
    const t = targetsIndex?.get(normTag(a.defenderTag));
    return {
      stars: a.stars || 0,
      destruction: a.destructionPercentage || 0,
      targetName: t?.name,
      targetRank: t?.rank,
    };
  });

/* ------------------------------------------------------------------ */
/*  Small components                                                   */
/* ------------------------------------------------------------------ */

// Three CoC-style stars; `earned` of them lit gold, the rest dark.
function Stars({ earned = 0, size = 16 }) {
  return (
    <span className="af-stars" aria-label={`${earned} of 3 stars`}>
      {[0, 1, 2].map((i) => {
        const lit = i < earned;
        return (
          <Star
            key={i}
            width={size}
            height={size}
            style={{
              color: lit ? '#ffd23f' : '#1d2a16',
              transform: i === 1 ? 'translateY(-3px)' : 'none',
            }}
            fill={lit ? '#ffd23f' : '#0c140a'}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        );
      })}
    </span>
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

function BaseCell({ member, side, rank, battleUnderway, thDiff, attacksPerMember = 2, targetsIndex }) {
  const earned = bestStarsAgainst(member);
  const ours = side === 'ours';

  const used = member.attacks?.length || 0;
  const left = Math.max(0, attacksPerMember - used);
  const attacks = resolveAttacks(member, targetsIndex);

  // Who attacked THIS base. The attacker is on the opposing side, which is the
  // same roster `targetsIndex` covers, so we can resolve its name/rank from it.
  const best = member.bestOpponentAttack;
  const attacker = best ? targetsIndex?.get(normTag(best.attackerTag)) : null;
  const timesHit = member.opponentAttacks || 0;

  return (
    <div className={`af-base af-base--${ours ? 'ours' : 'them'} ${ours ? 'af-base--left' : ''}`}>
      <img
        src={getTownHallIcon(member.townhallLevel)}
        alt=""
        className="af-th"
        onError={(e) => handleImageError(e, 'building')}
      />
      <div className="min-w-0 w-full">
        {battleUnderway && (
          <div className={`flex ${ours ? 'justify-end' : 'justify-start'} mb-0.5`}>
            <Stars earned={earned} />
          </div>
        )}
        <p className="af-bname truncate">
          {rank}. {member.name}
        </p>
        <p className="af-bsub">
          TH {member.townhallLevel}
          {!ours && typeof thDiff === 'number' && thDiff !== 0 && (
            <span
              className={`af-chip ${thDiff > 0 ? 'af-chip--heavy' : 'af-chip--light'} ml-1`}
              title={`Their #${rank} base is ${Math.abs(thDiff)} Town Hall level${Math.abs(thDiff) > 1 ? 's' : ''} ${thDiff > 0 ? 'higher than' : 'lower than'} your #${rank} base.`}
            >
              {thDiff > 0 ? `TH +${thDiff} vs your #${rank}` : `TH -${-thDiff} vs your #${rank}`}
            </span>
          )}
        </p>

        {/* Defense: who attacked this base (best attack shown). */}
        {battleUnderway && (
          best ? (
            <span
              className="af-bsub inline-flex items-center gap-1"
              style={{ flexDirection: ours ? 'row-reverse' : 'row', color: '#ffbdb6' }}
            >
              <span>
                Hit by {attacker?.rank ? `#${attacker.rank} ` : ''}{attacker?.name || 'enemy'}
                {timesHit > 1 ? ` (+${timesHit - 1})` : ''}
              </span>
              <span className="inline-flex items-center" style={{ color: '#ffd45e' }}>
                {best.stars}
                <Star width={11} height={11} fill="#ffd23f" style={{ color: '#ffd23f' }} aria-hidden="true" />
              </span>
              <span style={{ color: '#d7e7c8' }}>{formatPercentage(best.destructionPercentage)}</span>
            </span>
          ) : (
            <span className="af-bsub" style={{ color: '#9fd98a' }}>Not attacked yet</span>
          )
        )}

        {/* Offense: did this player attack, and who did they hit? */}
        {battleUnderway && (
          <div className={`mt-1 flex flex-col ${ours ? 'items-end' : 'items-start'} gap-0.5`}>
            <span className={`af-chip ${left > 0 ? 'af-chip--heavy' : 'af-chip--light'}`}>
              {left > 0
                ? `${left} attack${left > 1 ? 's' : ''} left`
                : `${used}/${attacksPerMember} used`}
            </span>
            {attacks.map((a, idx) => (
              <span
                key={idx}
                className="af-bsub inline-flex items-center gap-1"
                style={{ flexDirection: ours ? 'row-reverse' : 'row' }}
              >
                <span>→ {a.targetRank ? `#${a.targetRank} ` : ''}{a.targetName || 'enemy'}</span>
                <span className="inline-flex items-center" style={{ color: '#ffd45e' }}>
                  {a.stars}
                  <Star width={11} height={11} fill="#ffd23f" style={{ color: '#ffd23f' }} aria-hidden="true" />
                </span>
                <span style={{ color: '#d7e7c8' }}>{formatPercentage(a.destruction)}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="af-skel h-28 mb-6" />
      <div className="af-skel h-96" />
    </div>
  );
}

function CompositionChart({ ourMembers, oppMembers }) {
  const ours = thComposition(ourMembers);
  const them = thComposition(oppMembers);
  const levels = Array.from(new Set([...Object.keys(ours), ...Object.keys(them)].map(Number)))
    .filter((n) => n > 0)
    .sort((a, b) => b - a);
  const maxCount = Math.max(1, ...levels.map((lvl) => Math.max(ours[lvl] || 0, them[lvl] || 0)));

  return (
    <div className="af-panel p-5 md:p-6">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h3 className="af-display text-2xl">Town Hall composition</h3>
        <div className="flex items-center gap-2 text-sm font-bold">
          <span className="af-chip" style={{ background: 'linear-gradient(180deg,#ffd45e,#e58b12)', color: '#3b2a14' }}>Us</span>
          <span className="af-chip af-chip--heavy">Opponent</span>
        </div>
      </div>
      <div className="space-y-2">
        {levels.map((lvl) => {
          const o = ours[lvl] || 0;
          const t = them[lvl] || 0;
          return (
            <div key={lvl} className="flex items-center gap-3">
              <div className="flex items-center gap-2 w-14 shrink-0">
                <img src={getTownHallIcon(lvl)} alt="" width={26} height={26} className="w-6 h-6" onError={(e) => handleImageError(e, 'building')} />
                <span className="font-extrabold text-sm" style={{ color: '#ffe08a' }}>{lvl}</span>
              </div>
              <div className="flex-1 flex items-center gap-2">
                <span className="w-5 text-right text-sm font-bold" style={{ color: 'var(--af-gold)' }}>{o}</span>
                <div className="af-thbar af-thbar--ours flex-1"><i style={{ width: `${(o / maxCount) * 100}%` }} /></div>
              </div>
              <div className="flex-1 flex items-center gap-2">
                <div className="af-thbar af-thbar--them flex-1" style={{ transform: 'scaleX(-1)' }}><i style={{ width: `${(t / maxCount) * 100}%` }} /></div>
                <span className="w-5 text-sm font-bold" style={{ color: '#ff9f93' }}>{t}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

// Rounds that have at least one real war (warTag !== '#0' placeholder).
const startedRoundIndexes = (group) =>
  (group?.rounds || [])
    .map((r, i) => ({ i, started: (r.warTags || []).some((t) => t && t !== '#0') }))
    .filter((r) => r.started)
    .map((r) => r.i);

/**
 * WarView renders the scoreboard + war map + scouting for a single war.
 * `war` must be normalized so `war.clan` is OUR clan and `war.opponent` is theirs.
 * Works for both a regular current war and a single CWL round war.
 */
function WarView({ war, predicted = false }) {
  const ourMembers = useMemo(() => [...(war?.clan?.members || [])].sort(byMapPosition), [war]);
  const oppMembers = useMemo(() => [...(war?.opponent?.members || [])].sort(byMapPosition), [war]);

  // tag -> { name, rank } so each attack can name the base it hit.
  const ourIndex = useMemo(() => {
    const m = new Map();
    ourMembers.forEach((mem, i) => m.set(normTag(mem.tag), { name: mem.name, rank: i + 1 }));
    return m;
  }, [ourMembers]);
  const oppIndex = useMemo(() => {
    const m = new Map();
    oppMembers.forEach((mem, i) => m.set(normTag(mem.tag), { name: mem.name, rank: i + 1 }));
    return m;
  }, [oppMembers]);

  const us = war.clan;
  const opp = war.opponent;
  const battleUnderway = ['inWar', 'warEnded', 'ended'].includes(war.state);
  const attacksPerMember = war.attacksPerMember || 2;
  const totalAtk = (war.teamSize || ourMembers.length) * attacksPerMember;
  const ourUsed = us.attacks || 0;
  const theirUsed = opp.attacks || 0;
  const remaining = Math.max(0, totalAtk - ourUsed);

  const stateLabel = predicted ? 'Predicted' : getWarStateDisplay(war.state);
  const countdownTime = predicted ? null : war.state === 'preparation' ? war.startTime : war.endTime;
  const countdownLabel = predicted ? 'Not scheduled yet' : war.state === 'preparation' ? 'Battle day in' : 'Time left';

  const ourAvg = averageTh(ourMembers);
  const theirAvg = averageTh(oppMembers);
  const rows = Math.max(ourMembers.length, oppMembers.length);

  return (
    <div className="af-pop space-y-8">
      {predicted && (
        <div
          className="af-chip af-chip--light"
          style={{ display: 'flex', justifyContent: 'center', gap: '.4rem', padding: '.4rem .8rem', fontSize: '.8rem' }}
        >
          Predicted match-up — pairing &amp; lineup lock in when the war starts
        </div>
      )}
      {/* ---- Scoreboard banner ---- */}
      <div className="af-board">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 md:gap-4">
            {/* our side */}
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <img src={getClanBadge(us.badgeUrls)} alt="" className="af-crest" onError={(e) => handleImageError(e, 'general')} />
                <span className="af-sidename truncate">{us.name}</span>
              </div>
              <div className="af-atkbar mb-1">
                <i style={{ width: `${totalAtk ? (ourUsed / totalAtk) * 100 : 0}%` }} />
                <span><Swords className="w-3 h-3 inline mb-0.5" aria-hidden="true" /> {ourUsed}/{totalAtk}</span>
              </div>
              <div className="af-starbig"><Star className="w-5 h-5" fill="#ffd23f" style={{ color: '#ffd23f' }} aria-hidden="true" /> {us.stars || 0}</div>
            </div>

            {/* center sign */}
            <div className="af-sign">
              {countdownTime && (
                <p className="af-display text-xl" style={{ color: 'var(--af-gold)', textShadow: 'none' }}>
                  {timeRemaining(countdownTime)}
                </p>
              )}
              <p className="font-extrabold text-sm" style={{ color: '#ffe0a3' }}>{stateLabel}</p>
              <p className="text-[.65rem] font-bold mt-1" style={{ color: '#d9c7a0' }}>{countdownLabel}</p>
              {battleUnderway && (
                <p className="af-display text-lg mt-1" style={{ color: '#fff', textShadow: 'none' }}>
                  {remaining} <span className="text-[.6rem] font-bold align-middle" style={{ color: '#d9c7a0' }}>atk left</span>
                </p>
              )}
            </div>

            {/* their side */}
            <div className="min-w-0 text-right">
              <div className="flex items-center justify-end gap-2 mb-1">
                <span className="af-sidename truncate">{opp.name}</span>
                <img src={getClanBadge(opp.badgeUrls)} alt="" className="af-crest" onError={(e) => handleImageError(e, 'general')} />
              </div>
              <div className="af-atkbar mb-1">
                <i style={{ width: `${totalAtk ? (theirUsed / totalAtk) * 100 : 0}%`, left: 'auto', right: 0 }} />
                <span><Swords className="w-3 h-3 inline mb-0.5" aria-hidden="true" /> {theirUsed}/{totalAtk}</span>
              </div>
              <div className="af-starbig justify-end"><Star className="w-5 h-5" fill="#ffd23f" style={{ color: '#ffd23f' }} aria-hidden="true" /> {opp.stars || 0}</div>
            </div>
          </div>

          {/* levels row */}
          <div className="flex items-center justify-between mt-2 px-1">
            <span className="af-chip" style={{ background: '#241705' }}>Level {us.clanLevel || '?'}</span>
            <span className="af-chip" style={{ background: '#241705' }}>{war.teamSize} v {war.teamSize}</span>
            <span className="af-chip" style={{ background: '#241705' }}>Level {opp.clanLevel || '?'}</span>
          </div>
        </div>

        {/* ---- War map ---- */}
        <section>
          <SectionTitle icon={Swords}>War map</SectionTitle>
          <p className="af-bsub mb-2 px-1">
            Each row pairs mirrored bases (same number). The <span style={{ color: '#9fd98a' }}>green</span>/
            <span style={{ color: '#ff9f93' }}>red</span> tag shows the opponent&apos;s Town Hall versus your base
            at that number — e.g. <b>TH -1</b> means they&apos;re one level lower than yours.
          </p>
          <div className="af-panel p-3 md:p-4">
            <div className="flex items-center justify-between px-2 mb-2 text-sm font-extrabold">
              <span style={{ color: 'var(--af-gold)' }}>{us.name}</span>
              <span style={{ color: '#ff9f93' }}>{opp.name}</span>
            </div>
            <div className="af-map">
              {Array.from({ length: rows }).map((_, i) => {
                const ourM = ourMembers[i];
                const oppM = oppMembers[i];
                // War position = rank after sorting by mapPosition (the raw
                // mapPosition values aren't a clean 1..N and differ per clan).
                const rank = i + 1;
                const thDiff = ourM && oppM ? (oppM.townhallLevel || 0) - (ourM.townhallLevel || 0) : null;
                return (
                  <div className="af-maprow" key={rank}>
                    <div>{ourM ? <BaseCell member={ourM} side="ours" rank={rank} battleUnderway={battleUnderway} attacksPerMember={attacksPerMember} targetsIndex={oppIndex} /> : <div className="af-base af-base--left" style={{ opacity: .3 }} />}</div>
                    <div className="af-wall"><span className="af-wallnum">{rank}</span></div>
                    <div>{oppM ? <BaseCell member={oppM} side="them" rank={rank} battleUnderway={battleUnderway} thDiff={thDiff} attacksPerMember={attacksPerMember} targetsIndex={ourIndex} /> : <div className="af-base" style={{ opacity: .3 }} />}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---- Scouting summary ---- */}
        <section>
          <SectionTitle icon={BarChart3}>How they are built</SectionTitle>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            <div className="af-inset af-stat"><b>{theirAvg.toFixed(1)}</b><span>Their avg TH</span></div>
            <div className="af-inset af-stat">
              <b style={{ color: ourAvg >= theirAvg ? 'var(--af-green)' : '#ff7a70' }}>
                {ourAvg >= theirAvg ? '+' : ''}{(ourAvg - theirAvg).toFixed(1)}
              </b>
              <span>Our TH edge</span>
            </div>
            <div className="af-inset af-stat"><b>{opp.stars || 0}</b><span>Their stars</span></div>
            <div className="af-inset af-stat"><b>{formatPercentage(opp.destructionPercentage || 0)}</b><span>Their destruction</span></div>
          </div>
          <CompositionChart ourMembers={ourMembers} oppMembers={oppMembers} />
          <p className="text-sm font-bold mt-3 px-1" style={{ color: '#eaf3df' }}>
            {theirAvg > ourAvg
              ? 'They field a heavier roster on average — expect strong bases near the top.'
              : theirAvg < ourAvg
              ? 'We out-weigh them on average — the top of the map should be winnable.'
              : 'The rosters are evenly matched by town hall.'}
          </p>
        </section>
    </div>
  );
}

function NoWar({ title, children }) {
  return (
    <div className="af-panel af-pop p-8 text-center">
      <Shield className="w-14 h-14 mx-auto mb-3" style={{ color: 'var(--af-gold)', opacity: 0.7 }} aria-hidden="true" />
      <h3 className="af-display text-2xl mb-1">{title}</h3>
      <p className="font-bold" style={{ color: '#c9d4ee' }}>{children}</p>
    </div>
  );
}

// Leaguegroup member TH field is `townHallLevel`; war uses `townhallLevel`.
const groupMembers = (clan) =>
  (clan?.members || []).map((m) => ({ ...m, townhallLevel: m.townHallLevel ?? m.townhallLevel ?? 0 }));

// Predict a clan's war lineup from its CWL roster: the strongest Town Halls are
// the ones most likely to be fielded, so sort desc and take the top `teamSize`.
const predictLineup = (members, teamSize) => {
  const sorted = [...members].sort(
    (a, b) => (b.townhallLevel || 0) - (a.townhallLevel || 0) || (a.name || '').localeCompare(b.name || '')
  );
  const size = teamSize && teamSize > 0 ? Math.min(teamSize, sorted.length) : sorted.length;
  return { starters: sorted.slice(0, size), bench: sorted.slice(size) };
};

// Build a synthetic (preparation-style) war object from two leaguegroup clans,
// pairing each side's predicted lineup by strength so WarView can render it.
const buildPredictedWar = (ourGroupClan, oppGroupClan, teamSize) => {
  const lineup = (clan) =>
    predictLineup(groupMembers(clan), teamSize).starters.map((m, i) => ({
      ...m,
      mapPosition: i + 1,
      attacks: [],
    }));
  const ourLineup = lineup(ourGroupClan);
  const oppLineup = lineup(oppGroupClan);
  const side = (clan, members) => ({
    tag: clan.tag,
    name: clan.name,
    clanLevel: clan.clanLevel,
    badgeUrls: clan.badgeUrls,
    members,
    stars: 0,
    attacks: 0,
    destructionPercentage: 0,
  });
  return {
    state: 'preparation',
    teamSize: teamSize || Math.max(ourLineup.length, oppLineup.length),
    attacksPerMember: 1,
    clan: side(ourGroupClan, ourLineup),
    opponent: side(oppGroupClan, oppLineup),
  };
};

// A pre-match scouting card for a clan in the CWL group (roster is known from
// the leaguegroup even before you're scheduled to fight them).
function GroupClanCard({ clan, teamSize, confirmed }) {
  const members = groupMembers(clan);
  const avg = averageTh(members);
  const comp = thComposition(members);
  const levels = Object.keys(comp).map(Number).filter((n) => n > 0).sort((a, b) => b - a);
  const { starters, bench } = predictLineup(members, teamSize);

  return (
    <div className={`af-panel p-4 ${confirmed ? 'af-pop' : ''}`} style={confirmed ? { borderColor: 'var(--af-gold)' } : undefined}>
      <div className="flex items-center gap-3 mb-3">
        <img src={getClanBadge(clan.badgeUrls)} alt="" width={44} height={44} className="w-11 h-11 shrink-0" onError={(e) => handleImageError(e, 'general')} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="af-display text-xl truncate" style={{ textShadow: 'none' }}>{clan.name}</p>
            {confirmed && <span className="af-chip af-chip--light">Confirmed</span>}
          </div>
          <p className="af-bsub">{clan.tag} · Level {clan.clanLevel || '?'}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="af-inset af-stat"><b>{members.length}</b><span>Roster</span></div>
        <div className="af-inset af-stat"><b>{avg.toFixed(1)}</b><span>Avg TH</span></div>
      </div>
      <div className="flex flex-wrap gap-1 mb-3">
        {levels.map((lvl) => (
          <span key={lvl} className="af-chip inline-flex items-center gap-1" style={{ background: '#241705' }}>
            <img src={getTownHallIcon(lvl)} alt="" width={16} height={16} className="w-4 h-4" onError={(e) => handleImageError(e, 'building')} />
            {lvl}·{comp[lvl]}
          </span>
        ))}
      </div>

      {/* Predicted lineup from the CWL roster */}
      {starters.length > 0 && (
        <details className="af-inset p-3" open>
          <summary className="af-bname cursor-pointer" style={{ color: 'var(--af-gold)' }}>
            Predicted lineup{teamSize ? ` (top ${starters.length})` : ''}
          </summary>
          <p className="af-bsub mb-2">
            Their likely attackers — the strongest Town Halls on the CWL roster. Exact order isn&apos;t set until the war starts.
          </p>
          <ol className="space-y-1">
            {starters.map((m, i) => (
              <li key={m.tag || i} className="flex items-center gap-2">
                <span className="af-wallnum" style={{ width: 22, height: 22, fontSize: '.72rem' }}>{i + 1}</span>
                <img src={getTownHallIcon(m.townhallLevel)} alt="" className="w-6 h-6 shrink-0" onError={(e) => handleImageError(e, 'building')} />
                <span className="af-bname truncate flex-1">{m.name}</span>
                <span className="af-bsub shrink-0">TH {m.townhallLevel}</span>
              </li>
            ))}
          </ol>
          {bench.length > 0 && (
            <p className="af-bsub mt-2">+{bench.length} more on the roster (likely bench)</p>
          )}
        </details>
      )}
    </div>
  );
}

// For a round the game hasn't scheduled yet: we can't fetch the exact pairing,
// but we can narrow it to the clans we haven't faced and render a predicted
// war map (our CWL roster vs their predicted lineup).
function UpcomingOpponents({ group, ourTag, roundNumber, facedTags, teamSize }) {
  const ours = normTag(ourTag);
  const ourClan = (group.clans || []).find((c) => normTag(c.tag) === ours);
  const others = (group.clans || []).filter((c) => normTag(c.tag) !== ours);
  const faced = facedTags || new Set();
  const candidates = others.filter((c) => !faced.has(normTag(c.tag)));
  const played = others.filter((c) => faced.has(normTag(c.tag)));
  const certain = candidates.length === 1 ? candidates[0] : null;

  const [selTag, setSelTag] = useState(null);
  const selected =
    candidates.find((c) => normTag(c.tag) === selTag) || certain || candidates[0] || null;
  const predictedWar =
    ourClan && selected ? buildPredictedWar(ourClan, selected, teamSize) : null;

  return (
    <div className="space-y-5">
      <div className="af-panel af-pop p-5 text-center">
        <Trophy className="w-10 h-10 mx-auto mb-2" style={{ color: 'var(--af-gold)', opacity: 0.85 }} aria-hidden="true" />
        <h3 className="af-display text-2xl mb-1">
          {certain ? `Round ${roundNumber}: likely ${certain.name}` : `Round ${roundNumber} — predicted`}
        </h3>
        <p className="font-bold" style={{ color: '#c9d4ee' }}>
          {certain ? (
            <>Only one clan in your group is left to play, so this round is almost certainly{' '}
              <b style={{ color: 'var(--af-gold)' }}>{certain.name}</b>. The board below predicts the match-up from both CWL rosters.</>
          ) : candidates.length < others.length ? (
            <>Clash of Clans reveals each pairing only when the war day starts. You&apos;ve already played {played.length} clan{played.length > 1 ? 's' : ''}, so Round {roundNumber} is one of the {candidates.length} below — pick one to see the predicted war map.</>
          ) : (
            <>Clash of Clans reveals each pairing only when the war day starts. Pick a clan you could face to see the predicted war map from both CWL rosters.</>
          )}
        </p>
      </div>

      {/* Candidate picker (when more than one clan is still possible) */}
      {candidates.length > 1 && (
        <div className="flex flex-wrap gap-2 justify-center">
          {candidates.map((c) => {
            const active = selected && normTag(c.tag) === normTag(selected.tag);
            return (
              <button
                key={c.tag}
                type="button"
                onClick={() => setSelTag(normTag(c.tag))}
                className={`af-btn ${active ? 'af-btn--green' : ''}`}
                aria-pressed={active}
              >
                <img src={getClanBadge(c.badgeUrls)} alt="" className="w-5 h-5" onError={(e) => handleImageError(e, 'general')} />
                {c.name}
              </button>
            );
          })}
        </div>
      )}

      {/* Predicted war map */}
      {predictedWar ? (
        <WarView war={predictedWar} predicted />
      ) : (
        <NoWar title="Roster unavailable">
          We couldn&apos;t read the CWL rosters for this prediction.
        </NoWar>
      )}

      {played.length > 0 && (
        <details className="af-panel p-4">
          <summary className="af-display text-lg cursor-pointer" style={{ textShadow: 'none', color: '#c9d4ee' }}>
            Already played ({played.length})
          </summary>
          <div className="grid md:grid-cols-2 gap-3 mt-3" style={{ opacity: 0.75 }}>
            {played.map((c) => (
              <GroupClanCard key={c.tag} clan={c} teamSize={teamSize} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function WarOpponentPage() {
  const { slug } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [clan, setClan] = useState(null);
  const [warData, setWarData] = useState(null);
  const [cwlGroup, setCwlGroup] = useState(null);
  const [mode, setMode] = useState('war'); // 'war' | 'cwl'
  const [roundIndex, setRoundIndex] = useState(null);
  const [cwlWar, setCwlWar] = useState(null);
  const [cwlLoading, setCwlLoading] = useState(false);
  const [cwlError, setCwlError] = useState(null);
  // Opponents we've already played (by tag) + the CWL team size, derived by
  // scanning the rounds that have started. Used to narrow future-round guesses.
  const [facedTags, setFacedTags] = useState(() => new Set());
  const [cwlTeamSize, setCwlTeamSize] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const clanResponse = await apiService.getClanBySlug(slug);
      setClan(clanResponse.data.data);

      const [warRes, cwlRes] = await Promise.allSettled([
        apiService.getClanWar(slug),
        apiService.getClanWarLeague(slug),
      ]);
      const regWar = warRes.status === 'fulfilled' ? warRes.value?.data?.data : null;
      const group = cwlRes.status === 'fulfilled' ? cwlRes.value?.data?.data : null;
      setWarData(regWar || null);
      setCwlGroup(group || null);

      // Default to whichever mode actually has something to show.
      const regActive = regWar && regWar.state && regWar.state !== 'notInWar' && regWar.opponent;
      if (regActive) setMode('war');
      else if (startedRoundIndexes(group).length) setMode('cwl');
    } catch (err) {
      console.error('Error fetching opponent data:', err);
      setError(err.response?.data?.error || 'We could not load the war data. Try again.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Load one CWL round: fetch its wars and keep the one our clan is in.
  const loadRound = useCallback(
    async (idx) => {
      if (!clan || !cwlGroup) return;
      const round = cwlGroup.rounds?.[idx];
      if (!round) return;

      setRoundIndex(idx);
      setCwlLoading(true);
      setCwlError(null);
      setCwlWar(null);

      const ourTag = normTag(clan.clanTag);
      const tags = (round.warTags || []).filter((t) => t && t !== '#0');

      if (tags.length === 0) {
        setCwlError('This round has not started yet.');
        return;
      }

      try {
        const settled = await Promise.allSettled(tags.map((t) => apiService.getCwlWar(t)));
        let found = null;
        let anyFetched = false;
        let firstErr = null;
        for (const s of settled) {
          if (s.status === 'fulfilled') {
            anyFetched = true;
            const w = s.value?.data?.data;
            if (w && (normTag(w.clan?.tag) === ourTag || normTag(w.opponent?.tag) === ourTag)) {
              found = w;
              break;
            }
          } else if (!firstErr) {
            firstErr = s.reason?.response?.data?.error || s.reason?.message || 'request failed';
          }
        }
        if (!found) {
          // Distinguish "couldn't fetch" from "fetched but we're not in it (a bye)".
          setCwlError(
            anyFetched
              ? 'Your clan had no war this round (a bye in this CWL group).'
              : `Could not load this round's wars${firstErr ? `: ${firstErr}` : '.'}`
          );
          return;
        }
        // Normalize so our clan is always `clan`.
        const ours = normTag(found.clan?.tag) === ourTag ? found.clan : found.opponent;
        const theirs = ours === found.clan ? found.opponent : found.clan;
        setCwlWar({ ...found, clan: ours, opponent: theirs, attacksPerMember: found.attacksPerMember || 1 });
      } catch (e) {
        console.error('Error loading CWL round:', e);
        setCwlError('We could not load this CWL round. Try again.');
      } finally {
        setCwlLoading(false);
      }
    },
    [clan, cwlGroup]
  );

  // When CWL mode is first shown, auto-load the latest started round.
  useEffect(() => {
    if (mode === 'cwl' && cwlGroup && roundIndex === null) {
      const started = startedRoundIndexes(cwlGroup);
      if (started.length) loadRound(started[started.length - 1]);
    }
  }, [mode, cwlGroup, roundIndex, loadRound]);

  // Scan the started rounds once to learn which clans we've already faced and
  // the CWL team size — lets us narrow and predict future-round opponents.
  useEffect(() => {
    if (!clan || !cwlGroup) return;
    let cancelled = false;
    (async () => {
      const ourTag = normTag(clan.clanTag);
      const startedIdx = startedRoundIndexes(cwlGroup);
      const tags = startedIdx
        .flatMap((i) => cwlGroup.rounds[i].warTags || [])
        .filter((t) => t && t !== '#0');
      if (!tags.length) return;

      const settled = await Promise.allSettled(tags.map((t) => apiService.getCwlWar(t)));
      if (cancelled) return;

      const faced = new Set();
      let size = null;
      for (const s of settled) {
        if (s.status !== 'fulfilled') continue;
        const w = s.value?.data?.data;
        if (!w) continue;
        const a = normTag(w.clan?.tag);
        const b = normTag(w.opponent?.tag);
        if (a === ourTag || b === ourTag) {
          faced.add(a === ourTag ? b : a);
          if (!size && w.teamSize) size = w.teamSize;
        }
      }
      if (!cancelled) {
        setFacedTags(faced);
        if (size) setCwlTeamSize(size);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clan, cwlGroup]);

  const hasCwl = !!cwlGroup && (cwlGroup.rounds?.length || cwlGroup.clans?.length);
  const regActive = warData && warData.state && warData.state !== 'notInWar' && warData.opponent;

  const renderBody = () => {
    if (loading) return <PageSkeleton />;

    if (error || !clan) {
      return (
        <div role="alert" className="af-panel af-pop p-6 text-center max-w-2xl mx-auto" style={{ background: 'linear-gradient(180deg, #b93a33, #7d1f1b)' }}>
          <p className="af-display text-2xl mb-1">{error ? "Couldn't load the opponent" : 'Clan not found'}</p>
          <p className="font-bold mb-4">{error || 'Check the link and try again.'}</p>
          {error && <button type="button" className="af-btn af-btn--green" onClick={fetchData}>Try again</button>}
        </div>
      );
    }

    return (
      <>
        {/* Mode toggle */}
        {hasCwl && (
          <div className="flex gap-2 mb-6">
            <button
              type="button"
              className={`af-btn ${mode === 'war' ? 'af-btn--green' : ''}`}
              onClick={() => setMode('war')}
              aria-pressed={mode === 'war'}
            >
              <Swords className="w-4 h-4" aria-hidden="true" />
              Regular war
            </button>
            <button
              type="button"
              className={`af-btn ${mode === 'cwl' ? 'af-btn--green' : ''}`}
              onClick={() => setMode('cwl')}
              aria-pressed={mode === 'cwl'}
            >
              <Trophy className="w-4 h-4" aria-hidden="true" />
              Clan War League
            </button>
          </div>
        )}

        {/* Regular war */}
        {mode === 'war' &&
          (regActive ? (
            <WarView war={warData} />
          ) : (
            <NoWar title="No active war">
              {clan.name} isn&apos;t in a regular war right now.
              {hasCwl ? ' Try the Clan War League tab above.' : ' Check back once the next war is matched.'}
            </NoWar>
          ))}

        {/* CWL */}
        {mode === 'cwl' &&
          (hasCwl ? (
            <div className="space-y-5">
              {/* Round picker */}
              <div className="af-panel p-3 md:p-4">
                {cwlGroup.season && (
                  <p className="af-display text-xl mb-2" style={{ color: 'var(--af-gold)' }}>
                    CWL · {cwlGroup.season}
                  </p>
                )}
                <div className="flex flex-wrap gap-2">
                  {(cwlGroup.rounds || []).map((round, i) => {
                    const started = (round.warTags || []).some((t) => t && t !== '#0');
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setRoundIndex(i);
                          if (started) {
                            loadRound(i);
                          } else {
                            setCwlWar(null);
                            setCwlError(null);
                          }
                        }}
                        className={`af-btn ${roundIndex === i ? 'af-btn--green' : ''}`}
                        style={!started ? { opacity: 0.7 } : undefined}
                        aria-pressed={roundIndex === i}
                        title={started ? undefined : 'Not scheduled yet — shows the clans you could still face'}
                      >
                        Round {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {(() => {
                const selRound = roundIndex != null ? cwlGroup.rounds?.[roundIndex] : null;
                const selStarted = selRound ? (selRound.warTags || []).some((t) => t && t !== '#0') : false;

                if (roundIndex == null) {
                  return <NoWar title="Pick a round">Choose a round above to scout that opponent.</NoWar>;
                }
                if (!selStarted) {
                  return (
                    <UpcomingOpponents
                      group={cwlGroup}
                      ourTag={clan.clanTag}
                      roundNumber={roundIndex + 1}
                      facedTags={facedTags}
                      teamSize={cwlTeamSize}
                    />
                  );
                }
                if (cwlLoading) return <PageSkeleton />;
                if (cwlError) return <NoWar title="Round unavailable">{cwlError}</NoWar>;
                if (cwlWar) return <WarView war={cwlWar} />;
                return <NoWar title="Loading…">Fetching this round&apos;s war.</NoWar>;
              })()}
            </div>
          ) : (
            <NoWar title="No Clan War League">{clan.name} isn&apos;t in a CWL season right now.</NoWar>
          ))}
      </>
    );
  };

  return (
    <div className="af-war">
      <style>{THEME_CSS}</style>
      <main className="max-w-4xl mx-auto px-4 pt-8 pb-24" aria-busy={loading}>
        <Link to={`/clans/${slug}/war`} className="af-btn mb-5">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to war
        </Link>

        {(() => {
          const badge = clan ? getClanBadge(clan.cachedApiData?.badgeUrls) : null;
          return (
            <header
              className="af-hero af-pop mb-6"
              style={badge ? { '--hero-badge': `url("${badge}")` } : undefined}
            >
              <div className="af-hero-crest-wrap">
                {badge ? (
                  <img
                    src={badge}
                    alt={clan ? `${clan.cachedApiData?.name || clan.name} badge` : ''}
                    className="af-hero-crest"
                    onError={(e) => handleImageError(e, 'general')}
                  />
                ) : (
                  <Shield className="w-10 h-10" style={{ color: 'var(--af-gold)', opacity: 0.6 }} aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <span className="af-hero-kicker">
                  <Target className="w-3.5 h-3.5" aria-hidden="true" style={{ color: 'var(--af-red)' }} />
                  Opponent scouting
                </span>
                <h1 className="af-hero-title truncate">
                  {clan ? (clan.cachedApiData?.name || clan.name) : 'Scout opponent'}
                </h1>
                <p className="af-hero-sub">
                  The live war map — see how the other clan is built and prepared, in regular war and CWL.
                </p>
              </div>
            </header>
          );
        })()}

        {renderBody()}
      </main>
    </div>
  );
}

export default WarOpponentPage;
