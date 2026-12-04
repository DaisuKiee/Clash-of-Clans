import { useCallback, useEffect, useState } from 'react';
import {
  Gift,
  Trophy,
  Users,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  KeyRound,
  Hash,
  Clock,
  Crown,
  Bell,
} from 'lucide-react';
import apiService from '../services/api';
import { subscribeToPush, pushSupported } from '../utils/push';

/* ------------------------------------------------------------------ */
/*  Theme                                                              */
/* ------------------------------------------------------------------ */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800&display=swap');

.af-give {
  --af-gold: #ffc83d;
  --af-gold-deep: #e58b12;
  --af-edge: #241705;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff; min-height: 100vh;
  background:
    linear-gradient(180deg, rgba(43,29,12,.82), rgba(26,18,8,.9) 70%, rgba(18,12,6,.95)),
    url('/assets/backgrounds/giveaway.jpg'), url('/assets/backgrounds/homepage.jpg');
  background-size: cover, cover, cover;
  background-position: center, center, center;
  background-attachment: fixed, fixed, fixed;
}
.af-give .af-display {
  font-family: 'Lilita One', 'Nunito', sans-serif; letter-spacing: .02em;
  text-shadow: -2px -2px 0 var(--af-edge), 2px -2px 0 var(--af-edge), -2px 2px 0 var(--af-edge), 2px 2px 0 var(--af-edge), 0 4px 0 var(--af-edge);
}
.af-give-hero {
  position: relative; display: flex; align-items: center; gap: 1rem; overflow: hidden;
  padding: 1.1rem 1.3rem; border: 5px solid var(--af-edge); border-radius: 20px;
  background: radial-gradient(120% 140% at 0% 0%, rgba(255,200,61,.22), transparent 55%), linear-gradient(180deg, #7a5422, #3f2a10);
  box-shadow: inset 0 3px 0 rgba(255,255,255,.18), 0 8px 0 var(--af-edge), 0 16px 26px rgba(0,0,0,.35);
}
.af-give-crest {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 84px; height: 84px; border-radius: 16px;
  background: radial-gradient(circle at 50% 30%, #ffd766, var(--af-gold-deep));
  border: 4px solid var(--af-edge); box-shadow: inset 0 2px 0 rgba(255,255,255,.4), 0 4px 0 var(--af-edge);
}
.af-card {
  background: linear-gradient(180deg, #3a2a12, #241705);
  border: 4px solid var(--af-edge); border-radius: 18px;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.12), 0 6px 0 #140d05, 0 14px 22px rgba(0,0,0,.35);
}
.af-prize {
  display: inline-flex; align-items: center; gap: .5rem; font-family: 'Lilita One', sans-serif;
  font-size: 1.35rem; color: #fff8e6; letter-spacing: .01em;
}
.af-chip {
  display: inline-flex; align-items: center; gap: .3rem; font-weight: 800; font-size: .72rem;
  padding: .18rem .6rem; border-radius: 999px; border: 2px solid var(--af-edge); background: #241705; color: #ffe0a3;
}
.af-chip--clan { background: #34456b; color: #dbe6ff; }
.af-pill {
  display: inline-flex; align-items: center; gap: .3rem; font-weight: 800; font-size: .72rem;
  padding: .18rem .65rem; border-radius: 999px; border: 2px solid var(--af-edge);
}
.af-pill--live { background: linear-gradient(180deg, #5fd48c, #1f9d57); }
.af-pill--ended { background: #5c4a2a; color: #e9d3a3; }
.af-countdown {
  display: inline-flex; align-items: center; gap: .45rem;
  font-family: 'Lilita One', sans-serif; letter-spacing: .02em; font-size: 1.05rem;
  padding: .4rem .85rem; border-radius: 12px; border: 3px solid var(--af-edge); color: #3a2400;
  background: linear-gradient(180deg, #ffd766, var(--af-gold-deep));
  box-shadow: inset 0 2px 0 rgba(255,255,255,.5), 0 3px 0 var(--af-edge);
}
.af-countdown--soon { background: linear-gradient(180deg, #ff8a5c, #c23b16); color: #fff; }
.af-countdown-label { font-family: 'Nunito', sans-serif; font-weight: 800; font-size: .65rem; text-transform: uppercase; letter-spacing: .06em; opacity: .8; }
.af-dot { width: 8px; height: 8px; border-radius: 99px; background: #e5483f; display: inline-block; animation: af-blink 1s steps(2, start) infinite; }
@keyframes af-blink { 50% { opacity: .25; } }
.af-label { font-weight: 800; font-size: .78rem; text-transform: uppercase; letter-spacing: .04em; color: #e9d3a3; margin-bottom: .35rem; display: flex; align-items: center; gap: .4rem; }
.af-input {
  width: 100%; font-weight: 700; font-size: 1rem; color: #fff;
  padding: .65rem .8rem; border-radius: 12px; border: 3px solid var(--af-edge);
  background: #1a1105; outline: none; transition: border-color .15s, box-shadow .15s;
}
.af-input::placeholder { color: #9a8763; }
.af-input:focus { border-color: var(--af-gold-deep); box-shadow: 0 0 0 3px rgba(255,200,61,.25); }
.af-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: .5rem;
  font-family: 'Lilita One', sans-serif; letter-spacing: .02em; font-size: 1.02rem;
  padding: .65rem 1.2rem; border-radius: 14px; border: 3px solid var(--af-edge); color: #fff;
  cursor: pointer; transition: filter .15s, transform .08s;
}
.af-btn:active { transform: translateY(1px); }
.af-btn:disabled { opacity: .6; cursor: not-allowed; }
.af-btn--gold { background: linear-gradient(180deg, #ffd766, var(--af-gold-deep)); color: #3a2400; box-shadow: inset 0 2px 0 rgba(255,255,255,.5), 0 4px 0 var(--af-edge); }
.af-btn--wood { background: linear-gradient(180deg, #6a4a1e, #3f2a10); box-shadow: inset 0 2px 0 rgba(255,255,255,.2), 0 4px 0 var(--af-edge); }
.af-btn:hover:not(:disabled) { filter: brightness(1.08); }
.af-note {
  display: flex; gap: .55rem; align-items: flex-start; font-weight: 700; font-size: .85rem;
  padding: .7rem .85rem; border-radius: 12px; border: 2px solid var(--af-edge);
}
.af-note--ok { background: rgba(31,157,87,.2); color: #bff2d2; }
.af-note--err { background: rgba(190,40,40,.22); color: #ffc9c2; }
.af-note--info { background: rgba(255,200,61,.14); color: #f1dca8; }
.af-winner {
  display: flex; align-items: center; gap: .5rem; font-weight: 800;
  padding: .5rem .7rem; border-radius: 10px; background: rgba(255,200,61,.14); border: 2px solid var(--af-edge);
}
@keyframes af-pop { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.af-pop { animation: af-pop .35s ease-out both; }
@keyframes af-spin { to { transform: rotate(360deg); } }
.af-spin { animation: af-spin .8s linear infinite; }
@media (max-width: 640px) {
  .af-give-hero { flex-direction: column; text-align: center; padding: 1rem; }
  .af-give-crest { width: 64px; height: 64px; }
}
@media (prefers-reduced-motion: reduce) { .af-pop, .af-spin { animation: none; } }
`;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

// Live countdown — ticks down to the second so it feels alive.
const timeLeft = (endAt, now = Date.now()) => {
  if (!endAt) return null;
  const ms = new Date(endAt).getTime() - now;
  if (ms <= 0) return 'Ended';
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

/* ------------------------------------------------------------------ */
/*  One giveaway card                                                  */
/* ------------------------------------------------------------------ */

function GiveawayCard({ giveaway, now, onEntered }) {
  const [open, setOpen] = useState(false);
  const [playerTag, setPlayerTag] = useState('');
  const [token, setToken] = useState('');
  const [notify, setNotify] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  const ended = giveaway.status === 'ended' || (giveaway.endAt && new Date(giveaway.endAt).getTime() <= now);
  const msLeft = giveaway.endAt ? new Date(giveaway.endAt).getTime() - now : null;
  const soon = msLeft != null && msLeft > 0 && msLeft < 3600000; // under an hour

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(null);
    if (!playerTag.trim() || !token.trim()) {
      setError('Enter both your player tag and the in-game API token.');
      return;
    }
    setLoading(true);
    try {
      // If they want to be notified, subscribe to push first (best-effort).
      let pushSubscription = null;
      if (notify && pushSupported()) {
        pushSubscription = await subscribeToPush();
      }
      const res = await apiService.enterGiveaway(giveaway._id, {
        playerTag: playerTag.trim(),
        token: token.trim(),
        pushSubscription,
      });
      setSuccess(res?.data?.data || { entered: true });
      // Refresh the list so the entry count reflects this entry right away.
      onEntered?.();
    } catch (err) {
      setError(err?.response?.data?.error || 'Something went wrong. Please try again shortly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="af-card af-pop p-5">
      <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
        <h2 className="af-display text-2xl" style={{ color: 'var(--af-gold)' }}>{giveaway.title}</h2>
        {ended ? (
          <span className="af-pill af-pill--ended">Ended</span>
        ) : (
          <span className="af-pill af-pill--live">
            <span style={{ width: 7, height: 7, borderRadius: 99, background: '#eafff2', display: 'inline-block' }} />
            Live
          </span>
        )}
      </div>

      <p className="af-prize mb-2">
        <Trophy className="w-6 h-6" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
        {giveaway.prize}
      </p>

      {giveaway.description && (
        <p className="font-semibold mb-3" style={{ color: '#e2cfa6' }}>{giveaway.description}</p>
      )}

      {/* Live countdown */}
      {!ended && giveaway.endAt && (
        <div className="mb-3">
          <span className="af-countdown-label block mb-1">Ends in</span>
          <span className={`af-countdown ${soon ? 'af-countdown--soon' : ''}`}>
            <Clock className="w-4 h-4" aria-hidden="true" />
            {timeLeft(giveaway.endAt, now)}
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 mb-3">
        {giveaway.eligibleClans?.map((c) => (
          <span key={c.tag} className="af-chip af-chip--clan">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" /> {c.name}
          </span>
        ))}
        <span className="af-chip">
          <Users className="w-3.5 h-3.5" aria-hidden="true" /> {giveaway.entryCount} entered
        </span>
        {giveaway.numWinners > 1 && (
          <span className="af-chip">
            <Crown className="w-3.5 h-3.5" aria-hidden="true" /> {giveaway.numWinners} winners
          </span>
        )}
      </div>

      {/* Winners (ended) */}
      {ended && giveaway.winners?.length > 0 && (
        <div className="mb-3">
          <p className="af-label"><Crown className="w-3.5 h-3.5" aria-hidden="true" /> Winner{giveaway.winners.length > 1 ? 's' : ''}</p>
          <div className="space-y-1.5">
            {giveaway.winners.map((w, i) => (
              <div key={w.playerTag || i} className="af-winner">
                <Crown className="w-4 h-4" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                <span style={{ color: '#fff' }}>{w.playerName}</span>
                {w.clanName && <span style={{ color: '#c9b48c', fontWeight: 700 }}>· {w.clanName}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
      {ended && !(giveaway.winners?.length > 0) && (
        <div className="af-note af-note--info mb-3">
          <Clock className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          <span>
            This giveaway has ended.{' '}
            {giveaway.entryCount === 0 ? 'No one entered.' : 'Winners haven’t been drawn yet.'}
          </span>
        </div>
      )}

      {/* Enter flow */}
      {!ended && (
        success ? (
          <div className="af-note af-note--ok">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            <span>
              You&apos;re in, {success.player?.name || 'good luck'}! Entry confirmed for{' '}
              <strong>{giveaway.prize}</strong>.{' '}
              {success.notifyEnabled
                ? "We'll send you a push notification when winners are announced."
                : 'Winners are drawn by the admins — check back here.'}
            </span>
          </div>
        ) : open ? (
          <form onSubmit={submit} className="space-y-3">
            <div className="af-note af-note--info">
              <KeyRound className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <span>
                In-game: <strong>Settings → More Settings → API Token</strong>. We use it only to
                confirm you own the account and that you&apos;re in an eligible clan — it&apos;s never stored.
              </span>
            </div>
            <div>
              <label className="af-label" htmlFor={`tag-${giveaway._id}`}>
                <Hash className="w-3.5 h-3.5" aria-hidden="true" /> Player tag
              </label>
              <input
                id={`tag-${giveaway._id}`}
                className="af-input"
                placeholder="#ABC123XYZ"
                value={playerTag}
                onChange={(e) => setPlayerTag(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <div>
              <label className="af-label" htmlFor={`tok-${giveaway._id}`}>
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" /> In-game API token
              </label>
              <input
                id={`tok-${giveaway._id}`}
                className="af-input"
                placeholder="Paste the token from the game"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            {pushSupported() && (
              <label className="flex items-center gap-2 font-bold text-sm cursor-pointer" style={{ color: '#ecd9b0' }}>
                <input
                  type="checkbox"
                  checked={notify}
                  onChange={(e) => setNotify(e.target.checked)}
                  style={{ width: '1.1rem', height: '1.1rem', accentColor: 'var(--af-gold)' }}
                />
                <Bell className="w-4 h-4" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                Notify me when winners are announced
              </label>
            )}
            {error && (
              <div className="af-note af-note--err">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
            <div className="flex gap-2">
              <button type="submit" className="af-btn af-btn--gold" disabled={loading}>
                {loading ? (
                  <><Loader2 className="w-5 h-5 af-spin" aria-hidden="true" /> Verifying…</>
                ) : (
                  <><ShieldCheck className="w-5 h-5" aria-hidden="true" /> Enter giveaway</>
                )}
              </button>
              <button type="button" className="af-btn af-btn--wood" onClick={() => setOpen(false)} disabled={loading}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button type="button" className="af-btn af-btn--gold" onClick={() => setOpen(true)}>
            <Gift className="w-5 h-5" aria-hidden="true" /> Enter this giveaway
          </button>
        )
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function GiveawayPage() {
  const [loading, setLoading] = useState(true);
  const [giveaways, setGiveaways] = useState([]);
  const [now, setNow] = useState(Date.now());

  // Fetch the list. `silent` keeps the page from flashing its skeleton during
  // background polls / post-entry refreshes.
  const fetchGiveaways = useCallback(async ({ silent = false } = {}) => {
    try {
      if (!silent) setLoading(true);
      const res = await apiService.getGiveaways();
      setGiveaways(res?.data?.data || []);
    } catch {
      if (!silent) setGiveaways([]);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Initial load.
  useEffect(() => {
    fetchGiveaways();
  }, [fetchGiveaways]);

  // Poll so entry counts and freshly-drawn winners stay live across users.
  useEffect(() => {
    const id = setInterval(() => fetchGiveaways({ silent: true }), 15000);
    return () => clearInterval(id);
  }, [fetchGiveaways]);

  // Tick every second so countdowns update live.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const active = giveaways.filter((g) => g.status !== 'ended' && !(g.endAt && new Date(g.endAt).getTime() <= now));
  const past = giveaways.filter((g) => !active.includes(g));

  return (
    <div className="af-give">
      <style>{THEME_CSS}</style>
      <main className="max-w-3xl mx-auto px-4 pt-8 pb-24">
        {/* Hero */}
        <header className="af-give-hero af-pop mb-6">
          <span className="af-give-crest">
            <Gift className="w-11 h-11" style={{ color: '#3a2400' }} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="af-chip mb-1">Always Filipino</span>
            <h1 className="af-display text-3xl md:text-4xl" style={{ color: 'var(--af-gold)' }}>
              Giveaways
            </h1>
            <p className="font-bold mt-1" style={{ color: '#ecd9b0' }}>
              Verify with your in-game token to enter — only members of the eligible clan can win.
            </p>
          </div>
        </header>

        {loading ? (
          <div className="space-y-4" aria-hidden="true">
            <div className="af-card" style={{ height: 180, opacity: 0.5 }} />
            <div className="af-card" style={{ height: 180, opacity: 0.3 }} />
          </div>
        ) : giveaways.length === 0 ? (
          <div className="af-card af-pop p-8 text-center">
            <Gift className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--af-gold)', opacity: 0.7 }} aria-hidden="true" />
            <p className="af-display text-xl mb-1">No giveaways right now</p>
            <p className="font-semibold" style={{ color: '#d9c7a0' }}>
              Check back soon — new giveaways are posted here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {active.map((g) => (
              <GiveawayCard
                key={g._id}
                giveaway={g}
                now={now}
                onEntered={() => fetchGiveaways({ silent: true })}
              />
            ))}
            {past.length > 0 && (
              <>
                <h2 className="af-display text-xl mt-8 mb-1" style={{ color: '#e9d3a3' }}>Past giveaways</h2>
                {past.map((g) => (
                  <GiveawayCard
                    key={g._id}
                    giveaway={g}
                    now={now}
                    onEntered={() => fetchGiveaways({ silent: true })}
                  />
                ))}
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default GiveawayPage;
