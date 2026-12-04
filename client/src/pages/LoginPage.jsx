import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, Lock, User, AlertCircle, Eye, EyeOff, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import apiService from '../services/api';
import { clanBadgeFromClan } from '../utils/favicon';

/* ------------------------------------------------------------------ */
/*  Theme                                                              */
/* ------------------------------------------------------------------ */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800&display=swap');

.af-login {
  --af-gold: #ffc83d;
  --af-gold-deep: #e58b12;
  --af-edge: #241705;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff; min-height: 100vh;
  display: flex; align-items: center; justify-content: center;
  padding: 2.5rem 1rem;
  background:
    linear-gradient(180deg, rgba(14,20,12,.82), rgba(10,15,9,.9) 70%, rgba(6,10,6,.95)),
    url('/assets/backgrounds/homepage.jpg');
  background-size: cover, cover;
  background-position: center, center;
  background-attachment: fixed, fixed;
}
.af-login .af-display {
  font-family: 'Lilita One', 'Nunito', sans-serif; letter-spacing: .02em;
  text-shadow: -2px -2px 0 var(--af-edge), 2px -2px 0 var(--af-edge), -2px 2px 0 var(--af-edge), 2px 2px 0 var(--af-edge), 0 4px 0 var(--af-edge);
}
.af-login-crest {
  display: flex; align-items: center; justify-content: center; margin: 0 auto;
  width: 108px; height: 108px; border-radius: 9999px; overflow: hidden;
  background: radial-gradient(circle at 50% 30%, #6a4c1c, #2f2008);
  border: 4px solid var(--af-gold);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.3), 0 0 0 4px var(--af-edge), 0 8px 22px rgba(0,0,0,.5), 0 0 34px rgba(255,200,61,.3);
}
.af-card {
  position: relative; overflow: hidden;
  background: linear-gradient(180deg, #4a3417, #2f2008);
  border: 5px solid var(--af-edge); border-radius: 22px;
  box-shadow: inset 0 3px 0 rgba(255,255,255,.14), 0 10px 0 #140d05, 0 20px 40px rgba(0,0,0,.5);
}
/* gold top trim + rivets */
.af-card::before {
  content: ''; position: absolute; left: 0; right: 0; top: 0; height: 4px;
  background: linear-gradient(90deg, var(--af-gold-deep), #ffe98a, var(--af-gold-deep));
}
.af-label {
  display: flex; align-items: center; gap: .4rem;
  font-weight: 800; font-size: .78rem; text-transform: uppercase; letter-spacing: .05em;
  color: #e9d3a3; margin-bottom: .4rem;
}
.af-input {
  width: 100%; font-weight: 700; font-size: 1rem; color: #fff;
  padding: .72rem .9rem .72rem 2.5rem; border-radius: 12px; border: 3px solid var(--af-edge);
  background: #1a1105; outline: none; transition: border-color .15s, box-shadow .15s;
}
.af-input::placeholder { color: #9a8763; }
.af-input:focus { border-color: var(--af-gold-deep); box-shadow: 0 0 0 3px rgba(255,200,61,.25); }
.af-field { position: relative; }
.af-field > .af-ico {
  position: absolute; left: .8rem; top: 50%; transform: translateY(-50%);
  color: var(--af-gold); pointer-events: none;
}
.af-eye {
  position: absolute; right: .7rem; top: 50%; transform: translateY(-50%);
  color: var(--af-gold); background: none; border: none; cursor: pointer; padding: .2rem;
  transition: filter .15s;
}
.af-eye:hover { filter: brightness(1.2); }
.af-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: .5rem; width: 100%;
  font-family: 'Lilita One', sans-serif; letter-spacing: .03em; font-size: 1.15rem;
  padding: .8rem 1.2rem; border-radius: 14px; border: 3px solid var(--af-edge);
  color: #3a2400; cursor: pointer; transition: filter .15s, transform .08s;
  background: linear-gradient(180deg, #ffd766, var(--af-gold-deep));
  box-shadow: inset 0 2px 0 rgba(255,255,255,.5), 0 5px 0 var(--af-edge);
}
.af-btn:hover:not(:disabled) { filter: brightness(1.07); }
.af-btn:active:not(:disabled) { transform: translateY(2px); box-shadow: inset 0 2px 0 rgba(255,255,255,.5), 0 3px 0 var(--af-edge); }
.af-btn:disabled { opacity: .6; cursor: not-allowed; }
.af-err {
  display: flex; gap: .55rem; align-items: flex-start; font-weight: 700; font-size: .85rem;
  padding: .7rem .85rem; border-radius: 12px; border: 2px solid #7a1f1f;
  background: rgba(150,30,30,.25); color: #ffc9c2;
}
.af-back {
  display: inline-flex; align-items: center; gap: .4rem; font-weight: 800; font-size: .85rem;
  color: var(--af-gold); background: none; border: none; cursor: pointer; transition: filter .15s;
}
.af-back:hover { filter: brightness(1.2); }
@keyframes af-pop { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.af-pop { animation: af-pop .4s ease-out both; }
@keyframes af-spin { to { transform: rotate(360deg); } }
.af-spin { animation: af-spin .8s linear infinite; }
@media (prefers-reduced-motion: reduce) { .af-pop, .af-spin { animation: none; } }
`;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [badge, setBadge] = useState(null);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/admin';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  // Grab the main clan badge for the crest (graceful if unavailable).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiService.getClans();
        const clans = res?.data?.data || [];
        const main = clans.find((c) => c.isMainClan) || clans[0];
        const b = clanBadgeFromClan(main);
        if (!cancelled && b) setBadge(b);
      } catch {
        /* keep the shield fallback */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);
    try {
      const result = await login(username, password);
      if (result.success) {
        navigate(from, { replace: true });
      } else {
        setError(result.error || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      setError('An unexpected error occurred. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="af-login">
      <style>{THEME_CSS}</style>

      <div className="w-full max-w-md af-pop">
        {/* Header */}
        <div className="text-center mb-7">
          <div className="af-login-crest mb-4">
            {badge ? (
              <img src={badge} alt="Always Filipino badge" className="w-20 h-20 object-contain drop-shadow" />
            ) : (
              <Shield className="w-14 h-14" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
            )}
          </div>
          <h1 className="af-display text-4xl md:text-5xl" style={{ color: 'var(--af-gold)' }}>
            Always Filipino
          </h1>
          <p className="font-bold uppercase tracking-[0.2em] text-sm mt-1" style={{ color: '#ecd9b0' }}>
            Administration Portal
          </p>
        </div>

        {/* Card */}
        <div className="af-card p-7 md:p-8">
          <h2 className="af-display text-2xl text-center mb-6" style={{ color: 'var(--af-gold)' }}>
            Administrator Login
          </h2>

          {error && (
            <div className="af-err mb-5" role="alert">
              <AlertCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username */}
            <div>
              <label htmlFor="username" className="af-label">
                <User className="w-3.5 h-3.5" aria-hidden="true" /> Username
              </label>
              <div className="af-field">
                <User className="af-ico w-5 h-5" aria-hidden="true" />
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="af-input"
                  placeholder="Enter your username"
                  disabled={loading}
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="af-label">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" /> Password
              </label>
              <div className="af-field">
                <Lock className="af-ico w-5 h-5" aria-hidden="true" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="af-input"
                  style={{ paddingRight: '2.6rem' }}
                  placeholder="Enter your password"
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="af-eye"
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" className="af-btn" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 af-spin" aria-hidden="true" /> Logging in…
                </>
              ) : (
                'Login'
              )}
            </button>
          </form>

          <div className="mt-6 pt-5" style={{ borderTop: '2px solid rgba(255,200,61,.25)' }}>
            <p className="text-sm text-center font-semibold" style={{ color: '#d9c7a0' }}>
              This area is restricted to authorized administrators only.
            </p>
          </div>
        </div>

        {/* Back link */}
        <div className="text-center mt-6">
          <button onClick={() => navigate('/')} className="af-back">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to homepage
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
