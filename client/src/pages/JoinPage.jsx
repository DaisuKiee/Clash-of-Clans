import { useState } from 'react';
import {
  ShieldCheck,
  ExternalLink,
  UserPlus,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  KeyRound,
  Hash,
} from 'lucide-react';
import apiService from '../services/api';
import { handleImageError } from '../utils/assetMapper';

/* ------------------------------------------------------------------ */
/*  Theme                                                              */
/* ------------------------------------------------------------------ */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800&display=swap');

.af-join {
  --af-gold: #ffc83d;
  --af-gold-deep: #e58b12;
  --af-edge: #241705;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff; min-height: 100vh;
  background:
    linear-gradient(180deg, rgba(20,28,51,.82), rgba(14,19,36,.9) 70%, rgba(9,12,22,.95)),
    url('/assets/backgrounds/clanpage.jpg');
  background-size: cover, cover;
  background-position: center, center;
  background-attachment: fixed, fixed;
}
.af-join .af-display {
  font-family: 'Lilita One', 'Nunito', sans-serif; letter-spacing: .02em;
  text-shadow: -2px -2px 0 var(--af-edge), 2px -2px 0 var(--af-edge), -2px 2px 0 var(--af-edge), 2px 2px 0 var(--af-edge), 0 4px 0 var(--af-edge);
}
.af-join-hero {
  position: relative; display: flex; align-items: center; gap: 1rem; overflow: hidden;
  padding: 1.1rem 1.3rem; border: 5px solid var(--af-edge); border-radius: 20px;
  background: radial-gradient(120% 140% at 0% 0%, rgba(255,200,61,.22), transparent 55%), linear-gradient(180deg, #7a5422, #3f2a10);
  box-shadow: inset 0 3px 0 rgba(255,255,255,.18), 0 8px 0 var(--af-edge), 0 16px 26px rgba(0,0,0,.35);
}
.af-join-crest {
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  width: 84px; height: 84px; border-radius: 16px;
  background: radial-gradient(circle at 50% 30%, #6fe3a0, #1f9d57);
  border: 4px solid var(--af-edge); box-shadow: inset 0 2px 0 rgba(255,255,255,.4), 0 4px 0 var(--af-edge);
}
.af-card {
  background: linear-gradient(180deg, #3a2a12, #241705);
  border: 4px solid var(--af-edge); border-radius: 18px;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.12), 0 6px 0 #140d05, 0 14px 22px rgba(0,0,0,.35);
}
.af-chip {
  display: inline-flex; align-items: center; gap: .3rem; font-weight: 800; font-size: .72rem;
  padding: .18rem .6rem; border-radius: 999px; border: 2px solid var(--af-edge); background: var(--af-edge); color: #ffe0a3;
}
.af-step {
  display: flex; gap: .75rem; align-items: flex-start; padding: .2rem 0;
}
.af-step-num {
  flex-shrink: 0; width: 28px; height: 28px; border-radius: 999px;
  display: flex; align-items: center; justify-content: center;
  font-family: 'Lilita One', sans-serif; font-size: .95rem; color: #241705;
  background: linear-gradient(180deg, #ffd766, var(--af-gold-deep));
  border: 2px solid var(--af-edge); box-shadow: inset 0 1px 0 rgba(255,255,255,.5);
}
.af-label { font-weight: 800; font-size: .78rem; text-transform: uppercase; letter-spacing: .04em; color: #e9d3a3; margin-bottom: .35rem; display: flex; align-items: center; gap: .4rem; }
.af-input {
  width: 100%; font-weight: 700; font-size: 1rem; color: #fff;
  padding: .7rem .85rem; border-radius: 12px; border: 3px solid var(--af-edge);
  background: #1a1105; outline: none; transition: border-color .15s, box-shadow .15s;
}
.af-input::placeholder { color: #9a8763; }
.af-input:focus { border-color: var(--af-gold-deep); box-shadow: 0 0 0 3px rgba(255,200,61,.25); }
.af-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: .5rem;
  font-family: 'Lilita One', sans-serif; letter-spacing: .02em; font-size: 1.05rem;
  padding: .7rem 1.2rem; border-radius: 14px; border: 3px solid var(--af-edge); color: #fff;
  cursor: pointer; transition: filter .15s, transform .08s; width: 100%;
}
.af-btn:active { transform: translateY(1px); }
.af-btn:disabled { opacity: .6; cursor: not-allowed; }
.af-btn--gold { background: linear-gradient(180deg, #ffd766, var(--af-gold-deep)); color: #3a2400; box-shadow: inset 0 2px 0 rgba(255,255,255,.5), 0 4px 0 var(--af-edge); }
.af-btn--green { background: linear-gradient(180deg, #5fd48c, #1f9d57); box-shadow: inset 0 2px 0 rgba(255,255,255,.3), 0 4px 0 var(--af-edge); }
.af-btn:hover:not(:disabled) { filter: brightness(1.08); }
.af-note {
  display: flex; gap: .55rem; align-items: flex-start; font-weight: 700; font-size: .85rem;
  padding: .7rem .85rem; border-radius: 12px; border: 2px solid var(--af-edge);
}
.af-note--ok { background: rgba(31,157,87,.18); color: #bff2d2; }
.af-note--err { background: rgba(190,40,40,.2); color: #ffc9c2; }
.af-note--info { background: rgba(255,200,61,.14); color: #f1dca8; }
.af-player {
  display: flex; align-items: center; gap: .85rem; padding: .85rem;
  border-radius: 14px; border: 3px solid var(--af-edge);
  background: linear-gradient(180deg, #2f2110, #221607);
}
.af-player-badge { width: 54px; height: 54px; object-fit: contain; flex-shrink: 0; }
@keyframes af-pop { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
.af-pop { animation: af-pop .35s ease-out both; }
@keyframes af-spin { to { transform: rotate(360deg); } }
.af-spin { animation: af-spin .8s linear infinite; }
@media (max-width: 640px) {
  .af-join-hero { flex-direction: column; text-align: center; padding: 1rem; }
  .af-join-crest { width: 64px; height: 64px; }
}
@media (prefers-reduced-motion: reduce) { .af-pop, .af-spin { animation: none; } }
`;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function JoinPage() {
  const [playerTag, setPlayerTag] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null); // { player, mainClan, joinUrl, alreadyMember }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);

    const tag = playerTag.trim();
    if (!tag || !token.trim()) {
      setError('Enter both your player tag and the in-game API token.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiService.verifyPlayer({ playerTag: tag, token: token.trim() });
      const data = res?.data?.data;
      if (data?.verified) {
        setResult(data);
      } else {
        setError('Verification failed. Please try again with a fresh token.');
      }
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          'Something went wrong while verifying. Please try again shortly.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="af-join">
      <style>{THEME_CSS}</style>
      <main className="max-w-2xl mx-auto px-4 pt-8 pb-24">
        {/* Hero */}
        <header className="af-join-hero af-pop mb-6">
          <span className="af-join-crest">
            <ShieldCheck className="w-11 h-11" style={{ color: '#fff' }} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="af-chip mb-1">Always Filipino</span>
            <h1 className="af-display text-3xl md:text-4xl" style={{ color: 'var(--af-gold)' }}>
              Join the clan
            </h1>
            <p className="font-bold mt-1" style={{ color: '#ecd9b0' }}>
              Verify your account, then jump into the game to request to join.
            </p>
          </div>
        </header>

        {/* Success state */}
        {result ? (
          <div className="af-card af-pop p-5 space-y-4">
            <div className="af-note af-note--ok">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <span>
                Verified! You&apos;re confirmed as the owner of this account.
              </span>
            </div>

            {result.player && (
              <div className="af-player">
                {result.player.clan?.badgeUrls ? (
                  <img
                    src={result.player.clan.badgeUrls.medium || result.player.clan.badgeUrls.small}
                    alt=""
                    className="af-player-badge"
                    onError={handleImageError}
                  />
                ) : (
                  <ShieldCheck className="w-10 h-10" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
                )}
                <div className="min-w-0">
                  <p className="af-display text-lg" style={{ color: '#fff' }}>
                    {result.player.name}{' '}
                    <span style={{ color: '#c9b48c', fontSize: '.8rem' }}>{result.player.tag}</span>
                  </p>
                  <p className="text-sm font-bold" style={{ color: '#d9c7a0' }}>
                    TH{result.player.townHallLevel} · {result.player.trophies?.toLocaleString()} trophies
                    {result.player.clan ? ` · ${result.player.clan.name}` : ' · No clan'}
                  </p>
                </div>
              </div>
            )}

            {result.alreadyMember ? (
              <div className="af-note af-note--info">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                <span>You&apos;re already a member of {result.mainClan?.name}. Welcome back!</span>
              </div>
            ) : (
              <>
                <div className="af-note af-note--info">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                  <span>
                    The game handles the actual join. Tap below to open{' '}
                    {result.mainClan?.name || 'our clan'} in Clash of Clans and hit{' '}
                    <strong>Join</strong> — an officer will approve your request in-game.
                  </span>
                </div>
                {result.joinUrl && (
                  <a
                    href={result.joinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="af-btn af-btn--green"
                  >
                    <UserPlus className="w-5 h-5" aria-hidden="true" />
                    Request to join {result.mainClan?.name || 'the clan'} in-game
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
              </>
            )}

            <button
              type="button"
              className="af-btn af-btn--gold"
              onClick={() => {
                setResult(null);
                setPlayerTag('');
                setToken('');
              }}
            >
              Verify another account
            </button>
          </div>
        ) : (
          /* Form state */
          <div className="af-card af-pop p-5 space-y-5">
            {/* How to get the token */}
            <div>
              <h2 className="af-display text-xl mb-2">Get your in-game token</h2>
              <div className="space-y-1.5">
                {[
                  'Open Clash of Clans on your device.',
                  'Go to Settings → More Settings.',
                  'Tap the API Token button to copy a fresh token.',
                  'Paste your player tag and that token below.',
                ].map((s, i) => (
                  <div className="af-step" key={i}>
                    <span className="af-step-num">{i + 1}</span>
                    <p className="font-semibold pt-0.5" style={{ color: '#ecd9b0' }}>
                      {s}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs font-bold mt-2" style={{ color: '#c9a86a' }}>
                Tokens expire within a couple of minutes — copy it right before you verify.
              </p>
            </div>

            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="af-label" htmlFor="playerTag">
                  <Hash className="w-3.5 h-3.5" aria-hidden="true" /> Player tag
                </label>
                <input
                  id="playerTag"
                  className="af-input"
                  placeholder="#ABC123XYZ"
                  value={playerTag}
                  onChange={(e) => setPlayerTag(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>
              <div>
                <label className="af-label" htmlFor="token">
                  <KeyRound className="w-3.5 h-3.5" aria-hidden="true" /> In-game API token
                </label>
                <input
                  id="token"
                  className="af-input"
                  placeholder="Paste the token from the game"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                />
              </div>

              {error && (
                <div className="af-note af-note--err">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="af-btn af-btn--gold" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 af-spin" aria-hidden="true" /> Verifying…
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5" aria-hidden="true" /> Verify my account
                  </>
                )}
              </button>
            </form>

            <p className="text-xs font-semibold" style={{ color: '#b7a079' }}>
              We only use the token to confirm you own the account — it&apos;s never stored, and it
              can&apos;t change anything in your game.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default JoinPage;
