import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  Users,
  Bell,
  Settings,
  RefreshCw,
  AlertCircle,
  Plus,
  Trash2,
  Edit2,
  Check,
  Clock,
  Info,
  Trophy,
  Swords,
  Pin,
  X,
  Menu,
  LogOut,
  Gift,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { clanBadgeFromClan } from '../utils/favicon';
import { formatRelativeTime, formatNumber } from '../utils/formatters';

/* ------------------------------------------------------------------ */
/*  Theme (same look as the other pages, plus admin-specific bits)     */
/* ------------------------------------------------------------------ */

const THEME_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@600;700;800&display=swap');

.af-home {
  --af-panel: #34456b;
  --af-panel-dark: #243252;
  --af-panel-edge: #141c33;
  --af-gold: #ffc83d;
  --af-gold-deep: #e58b12;
  --af-green: #8ed12e;
  --af-green-deep: #4c9a12;
  --af-red: #e5483f;
  --af-red-deep: #a8241d;
  font-family: 'Nunito', system-ui, sans-serif;
  color: #fff;
  min-height: 100vh;
  background:
    radial-gradient(130% 70% at 50% -10%, rgba(255,200,61,.16), transparent 55%),
    linear-gradient(180deg, rgba(43,29,12,.82), rgba(26,18,8,.9) 68%, rgba(18,12,6,.96)),
    url('/assets/backgrounds/homepage.jpg');
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
}
.af-home .af-display, .af-backdrop .af-display {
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

/* Forms */
.af-label { display: block; font-weight: 800; margin-bottom: .35rem; }
.af-help { font-size: .8rem; font-weight: 700; color: #c9d4ee; margin-top: .3rem; }
.af-input {
  width: 100%;
  background: #f3e3b8;
  color: #3b2a14;
  font-weight: 800;
  padding: .6rem .8rem;
  border: 3px solid var(--af-panel-edge);
  border-radius: 10px;
  box-shadow: inset 0 3px 0 rgba(0,0,0,.18);
  outline: none;
}
.af-input::placeholder { color: #8a7650; }
.af-input:focus-visible { box-shadow: inset 0 3px 0 rgba(0,0,0,.18), 0 0 0 4px var(--af-gold); }
.af-input:disabled { opacity: .65; cursor: not-allowed; }
.af-check { display: flex; align-items: center; gap: .6rem; padding: .65rem .8rem; font-weight: 800; cursor: pointer; }
.af-check input { width: 1.15rem; height: 1.15rem; accent-color: var(--af-gold); }

/* Buttons */
.af-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .45rem;
  font-family: 'Lilita One', sans-serif;
  font-size: 1.05rem;
  color: #fff;
  padding: .5rem 1.15rem;
  border: 4px solid var(--af-panel-edge);
  border-radius: 12px;
  background: linear-gradient(180deg, var(--af-green), var(--af-green-deep));
  box-shadow: inset 0 3px 0 rgba(255,255,255,.45), 0 5px 0 var(--af-panel-edge);
  text-shadow: 0 2px 0 rgba(0,0,0,.45);
  cursor: pointer;
  transition: transform .08s, box-shadow .08s, filter .15s;
}
.af-btn:hover:not(:disabled) { filter: brightness(1.08); }
.af-btn:active:not(:disabled) { transform: translateY(4px); box-shadow: inset 0 3px 0 rgba(255,255,255,.45), 0 1px 0 var(--af-panel-edge); }
.af-btn:focus-visible { outline: 4px solid #fff; outline-offset: 2px; }
.af-btn:disabled { filter: grayscale(.7) brightness(.85); cursor: not-allowed; }
.af-btn--gold { background: linear-gradient(180deg, var(--af-gold), var(--af-gold-deep)); color: #3b2a14; text-shadow: 0 1px 0 rgba(255,255,255,.4); }
.af-btn--plain { background: linear-gradient(180deg, #5a6d9c, var(--af-panel)); }
.af-btn--red { background: linear-gradient(180deg, #f0645b, var(--af-red-deep)); }
.af-btn--sm { font-size: .95rem; padding: .3rem .9rem; }

.af-icon-btn {
  display: inline-flex;
  padding: .45rem;
  border-radius: 10px;
  border: 2px solid var(--af-panel-edge);
  background: var(--af-panel);
  color: var(--af-gold);
  cursor: pointer;
  transition: background .15s;
}
.af-icon-btn:hover { background: #4a5f92; }
.af-icon-btn:focus-visible { outline: 3px solid var(--af-gold); outline-offset: 2px; }
.af-icon-btn--danger { color: #ff8a82; }

/* Tabs */
.af-tab {
  display: inline-flex;
  align-items: center;
  gap: .4rem;
  white-space: nowrap;
  font-weight: 800;
  padding: .5rem 1rem;
  border-radius: 999px;
  border: 2px solid var(--af-panel-edge);
  background: var(--af-panel);
  color: #fff;
  cursor: pointer;
  transition: background .15s;
}
.af-tab:hover { background: #4a5f92; }
.af-tab:focus-visible { outline: 3px solid var(--af-gold); outline-offset: 2px; }
.af-tab[aria-selected='true'] { background: linear-gradient(180deg, var(--af-gold), var(--af-gold-deep)); color: #3b2a14; }

/* Chips and pills */
.af-pill {
  display: inline-block;
  font-size: .75rem;
  font-weight: 800;
  padding: .15rem .6rem;
  border-radius: 999px;
  border: 2px solid var(--af-panel-edge);
  background: #5c6c93;
}
.af-pill--on { background: var(--af-green-deep); }
.af-pill--gold { background: var(--af-gold); color: #3b2a14; }
.af-pill--info { background: #3d7fd1; }
.af-pill--warning { background: #d99a1c; color: #2c1d00; }
.af-pill--success { background: var(--af-green-deep); }
.af-pill--error { background: var(--af-red-deep); }
.af-pill--event { background: #8f62d6; }

/* Stats */
.af-stat { padding: .75rem .8rem; display: flex; align-items: center; gap: .7rem; }
.af-stat b {
  display: block;
  font-family: 'Lilita One', sans-serif;
  font-size: 1.6rem;
  line-height: 1.1;
  color: var(--af-gold);
  text-shadow: 0 2px 0 rgba(0,0,0,.5);
}
.af-stat span { font-size: .8rem; font-weight: 700; color: #c9d4ee; }

/* Table */
.af-table { width: 100%; border-collapse: separate; border-spacing: 0 6px; min-width: 640px; }
.af-table th { font-family: 'Lilita One', sans-serif; font-weight: 400; text-align: left; padding: .4rem .75rem; color: var(--af-gold); }
.af-table td { padding: .55rem .75rem; background: rgba(10,16,34,.4); font-weight: 700; }
.af-table td:first-child { border-radius: 10px 0 0 10px; }
.af-table td:last-child { border-radius: 0 10px 10px 0; }
.af-table tr:hover td { background: rgba(255,255,255,.08); }

/* Banners */
.af-banner { display: flex; gap: .6rem; align-items: flex-start; padding: .75rem .9rem; border-radius: 12px; border: 2px solid var(--af-panel-edge); font-weight: 700; font-size: .9rem; }
.af-banner--info { background: rgba(61,127,209,.35); }
.af-banner--warn { background: rgba(217,154,28,.35); }
.af-banner--error { background: rgba(229,72,63,.35); }

/* Modal and toast */
.af-backdrop {
  /* carries its own tokens + font so it renders correctly as a body-level portal */
  --af-panel: #34456b; --af-panel-dark: #243252; --af-panel-edge: #141c33;
  --af-gold: #ffc83d; --af-gold-deep: #e58b12;
  --af-green: #8ed12e; --af-green-deep: #4c9a12; --af-red: #e5483f; --af-red-deep: #a8241d;
  font-family: 'Nunito', system-ui, sans-serif; color: #fff;
  position: fixed; inset: 0; z-index: 50; overflow-y: auto; background: rgba(10,16,34,.72);
}
.af-modal-wrap { display: flex; align-items: center; justify-content: center; min-height: 100%; padding: 2rem 1rem; }
.af-modal { width: 100%; max-width: 32rem; }
.af-toast { position: fixed; left: 50%; bottom: 1.25rem; transform: translateX(-50%); z-index: 60; max-width: calc(100vw - 2rem); }

@keyframes af-shimmer { 100% { transform: translateX(100%); } }
.af-skel { position: relative; overflow: hidden; background: rgba(255,255,255,.12); border-radius: 10px; }
.af-skel::after {
  content: ''; position: absolute; inset: 0; transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(255,255,255,.25), transparent);
  animation: af-shimmer 1.2s infinite;
}
@keyframes af-pop { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: none; } }
.af-pop { animation: af-pop .25s ease-out both; }

@media (prefers-reduced-motion: reduce) {
  .af-pop, .af-skel::after { animation: none; }
  .af-btn, .af-tab, .af-icon-btn, .af-sidebar { transition: none; }
  .af-icon-btn .af-spin, .af-spin { animation: none !important; }
}

/* Dashboard shell */
.af-shell { display: flex; min-height: 100vh; }
.af-sidebar {
  position: sticky; top: 0; align-self: flex-start; z-index: 50;
  width: 250px; flex-shrink: 0; height: 100vh; overflow-y: auto;
  display: flex; flex-direction: column; gap: .3rem; padding: 1.1rem .8rem;
  background: linear-gradient(180deg, #2a3a5e, #19233d);
  border-right: 4px solid var(--af-panel-edge);
  box-shadow: 4px 0 18px rgba(0,0,0,.3);
}
.af-side-brand {
  display: flex; align-items: center; gap: .6rem;
  padding: .2rem .4rem 1rem; margin-bottom: .6rem;
  border-bottom: 2px solid rgba(255,255,255,.1);
}
.af-side-crest {
  width: 44px; height: 44px; border-radius: 11px; flex-shrink: 0; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  background: #19233d; border: 2px solid var(--af-gold);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.25);
}
.af-side-link {
  display: flex; align-items: center; gap: .7rem; width: 100%;
  font-weight: 800; font-size: .95rem; color: #d7e0f5; text-align: left;
  padding: .62rem .8rem; border-radius: 12px; border: 2px solid transparent;
  background: transparent; cursor: pointer; transition: background .15s, color .15s;
}
.af-side-link:hover { background: rgba(255,255,255,.08); color: #fff; }
.af-side-link[aria-current='true'] {
  background: linear-gradient(180deg, var(--af-gold), var(--af-gold-deep));
  color: #3b2a14; border-color: var(--af-panel-edge);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.4), 0 3px 0 var(--af-panel-edge);
}
.af-side-foot {
  margin-top: auto; padding-top: .8rem; display: flex; flex-direction: column; gap: .4rem;
  border-top: 2px solid rgba(255,255,255,.1);
}
.af-topbar {
  position: sticky; top: 0; z-index: 30;
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: .75rem 1.1rem;
  background: linear-gradient(180deg, #34456b, #243252);
  border-bottom: 4px solid var(--af-panel-edge);
  box-shadow: 0 4px 14px rgba(0,0,0,.3);
}
.af-hamb { display: none; }
.af-scrim { display: none; }
@media (max-width: 860px) {
  .af-sidebar {
    position: fixed; top: 0; left: 0; height: 100vh;
    transform: translateX(-100%); transition: transform .22s ease;
  }
  .af-sidebar.is-open { transform: translateX(0); }
  .af-hamb { display: inline-flex; }
  .af-scrim.is-open {
    display: block; position: fixed; inset: 0; z-index: 45; background: rgba(10,16,34,.6);
  }
}
`;

/* ------------------------------------------------------------------ */
/*  Shared pieces                                                      */
/* ------------------------------------------------------------------ */

function Stat({ icon: Icon, color = 'var(--af-gold)', value, label }) {
  return (
    <div className="af-inset af-stat">
      <Icon className="w-8 h-8 shrink-0" style={{ color }} aria-hidden="true" />
      <div>
        <b>{value}</b>
        <span>{label}</span>
      </div>
    </div>
  );
}

function PanelTitle({ icon: Icon, children, right }) {
  return (
    <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
      <h2 className="af-display text-2xl md:text-3xl flex items-center gap-2">
        {Icon && <Icon className="w-6 h-6" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />}
        {children}
      </h2>
      {right}
    </div>
  );
}

function Banner({ tone = 'info', icon: Icon = Info, children }) {
  return (
    <div className={`af-banner af-banner--${tone}`} role={tone === 'error' ? 'alert' : undefined}>
      <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

function Loading({ rows = 3 }) {
  return (
    <div aria-hidden="true" className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="af-skel h-20" />
      ))}
    </div>
  );
}

function ErrorPanel({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="af-panel af-pop p-6 text-center"
      style={{ background: 'linear-gradient(180deg, #b93a33, #7d1f1b)' }}
    >
      <p className="af-display text-2xl mb-1">Something went wrong</p>
      <p className="font-bold mb-4">{message}</p>
      {onRetry && (
        <button type="button" className="af-btn" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className="af-backdrop">
      <div
        className="af-modal-wrap"
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="af-panel af-modal af-pop p-5 md:p-6" role="dialog" aria-modal="true" aria-label={title}>
          <div className="flex items-start justify-between gap-3 mb-4">
            <h2 className="af-display text-2xl">{title}</h2>
            <button type="button" className="af-icon-btn" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

function FormActions({ onCancel, loading, submitLabel, loadingLabel }) {
  return (
    <div className="flex justify-end gap-3 pt-2">
      <button type="button" className="af-btn af-btn--plain" onClick={onCancel} disabled={loading}>
        Cancel
      </button>
      <button type="submit" className="af-btn af-btn--gold" disabled={loading}>
        {loading ? loadingLabel : submitLabel}
      </button>
    </div>
  );
}

const errMsg = (err, fallback) => err?.response?.data?.error || fallback;

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: Settings },
  { id: 'clans', label: 'Clans', icon: Shield },
  { id: 'organization', label: 'Organization', icon: Users },
  { id: 'announcements', label: 'Announcements', icon: Bell },
  { id: 'giveaways', label: 'Giveaways', icon: Gift },
  { id: 'sync', label: 'Synchronization', icon: RefreshCw },
];

function AdminPage() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [badge, setBadge] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirmState, setConfirmState] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/admin' } } });
    }
  }, [isAuthenticated, navigate]);

  // Main clan badge for the sidebar brand (graceful if unavailable).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getClans();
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

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const selectTab = (id) => {
    setActiveTab(id);
    setSidebarOpen(false);
  };

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const notify = useCallback((text, tone = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ text, tone });
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  const confirm = useCallback(
    (opts) => new Promise((resolve) => setConfirmState({ ...opts, resolve })),
    []
  );

  const closeConfirm = (result) => {
    confirmState?.resolve(result);
    setConfirmState(null);
  };

  const ui = { notify, confirm };

  if (!isAuthenticated) {
    return (
      <div className="af-home">
        <style>{THEME_CSS}</style>
        <main className="max-w-5xl mx-auto px-4 py-16">
          <Loading />
        </main>
      </div>
    );
  }

  const activeLabel = TABS.find((t) => t.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="af-home">
      <style>{THEME_CSS}</style>

      <div className="af-shell">
        {/* Mobile scrim */}
        <div
          className={`af-scrim ${sidebarOpen ? 'is-open' : ''}`}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />

        {/* Sidebar */}
        <aside className={`af-sidebar ${sidebarOpen ? 'is-open' : ''}`} aria-label="Admin navigation">
          <div className="af-side-brand">
            <span className="af-side-crest">
              {badge ? (
                <img src={badge} alt="" className="w-9 h-9 object-contain" />
              ) : (
                <Shield className="w-6 h-6" style={{ color: 'var(--af-gold)' }} aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0 leading-tight">
              <div className="af-display text-lg" style={{ color: 'var(--af-gold)', textShadow: 'none' }}>
                Always Filipino
              </div>
              <div className="text-xs font-bold" style={{ color: '#aebbd8' }}>Admin console</div>
            </div>
          </div>

          <nav className="flex flex-col gap-1" aria-label="Sections">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className="af-side-link"
                  aria-current={activeTab === tab.id}
                  onClick={() => selectTab(tab.id)}
                >
                  <Icon size={18} aria-hidden="true" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="af-side-foot">
            <button type="button" className="af-side-link" onClick={() => navigate('/')}>
              <Info size={18} aria-hidden="true" />
              Back to site
            </button>
            <button type="button" className="af-side-link" onClick={handleLogout} style={{ color: '#ff9a93' }}>
              <LogOut size={18} aria-hidden="true" />
              Log out
            </button>
          </div>
        </aside>

        {/* Content column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Admin top bar */}
          <header className="af-topbar">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                className="af-icon-btn af-hamb"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation"
              >
                <Menu size={20} />
              </button>
              <h1 className="af-display text-2xl md:text-3xl truncate" style={{ color: 'var(--af-gold)' }}>
                {activeLabel}
              </h1>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right hidden sm:block leading-tight">
                <div className="font-extrabold text-sm" style={{ color: '#fff' }}>{user?.username}</div>
                {user?.role && (
                  <div className="text-xs font-bold capitalize" style={{ color: '#aebbd8' }}>{user.role}</div>
                )}
              </div>
              <span
                className="flex items-center justify-center w-9 h-9 rounded-full shrink-0"
                style={{ background: 'var(--af-gold)', color: '#3b2a14', fontWeight: 800, border: '2px solid var(--af-panel-edge)' }}
                aria-hidden="true"
              >
                {(user?.username || '?').charAt(0).toUpperCase()}
              </span>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 px-4 md:px-8 py-6 pb-24 w-full max-w-6xl mx-auto">
            <div id="admin-panel" role="tabpanel" aria-label={activeLabel}>
              {activeTab === 'dashboard' && <DashboardTab ui={ui} />}
              {activeTab === 'clans' && <ClansTab isAdmin={isAdmin()} ui={ui} />}
              {activeTab === 'organization' && <OrganizationTab isAdmin={isAdmin()} ui={ui} />}
              {activeTab === 'announcements' && <AnnouncementsTab ui={ui} />}
              {activeTab === 'giveaways' && <GiveawaysTab isAdmin={isAdmin()} ui={ui} />}
              {activeTab === 'sync' && <SyncTab isAdmin={isAdmin()} ui={ui} />}
            </div>
          </main>
        </div>
      </div>

      {/* Confirm dialog */}
      {confirmState && (
        <Modal title={confirmState.title} onClose={() => closeConfirm(false)}>
          <p className="font-bold mb-5" style={{ color: '#e7ecf9' }}>
            {confirmState.message}
          </p>
          <div className="flex justify-end gap-3">
            <button type="button" className="af-btn af-btn--plain" onClick={() => closeConfirm(false)}>
              Cancel
            </button>
            <button type="button" className="af-btn af-btn--red" onClick={() => closeConfirm(true)}>
              {confirmState.confirmLabel || 'Confirm'}
            </button>
          </div>
        </Modal>
      )}

      {/* Toast */}
      <div className="af-toast" aria-live="polite">
        {toast && (
          <div className={`af-banner af-pop ${toast.tone === 'error' ? 'af-banner--error' : toast.tone === 'warn' ? 'af-banner--warn' : 'af-banner--info'}`} style={{ background: toast.tone === 'success' ? 'var(--af-green-deep)' : undefined, boxShadow: '0 6px 0 var(--af-panel-edge)' }}>
            {toast.tone === 'success' ? <Check className="w-5 h-5 shrink-0" aria-hidden="true" /> : <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />}
            <div>{toast.text}</div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Dashboard                                                          */
/* ------------------------------------------------------------------ */

function DashboardTab({ ui }) {
  const [clans, setClans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [syncing, setSyncing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getClans();
      setClans(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError('We could not load the dashboard. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const syncAllClans = async () => {
    setSyncing(true);
    let failed = 0;
    let firstError = '';
    await Promise.all(
      clans.map((clan) =>
        api.syncClan(clan._id).catch((err) => {
          failed += 1;
          firstError = firstError || errMsg(err, '');
          console.error(`Failed to sync clan ${clan.name}:`, err);
        })
      )
    );
    await fetchData();
    setSyncing(false);
    if (failed === 0) ui.notify('All clans synced.');
    else ui.notify(
        `${failed} of ${clans.length} clans failed to sync${firstError ? `: ${firstError}` : '. Check the Synchronization tab.'}`,
        'warn'
      );
  };

  if (loading) return <Loading rows={4} />;
  if (error) return <ErrorPanel message={error} onRetry={fetchData} />;

  const sum = (key) => clans.reduce((acc, c) => acc + (c.cachedApiData?.[key] || 0), 0);

  return (
    <div className="space-y-6 af-pop">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat icon={Shield} value={clans.length} label="Total clans" />
        <Stat icon={Users} value={formatNumber(sum('members'))} label="Total members" />
        <Stat icon={Trophy} value={formatNumber(sum('clanPoints'))} label="Combined clan points" />
        <Stat icon={Swords} color="#8ed12e" value={formatNumber(sum('warWins'))} label="War wins" />
      </div>

      <section className="af-panel p-5 md:p-6">
        <PanelTitle icon={RefreshCw}>Quick actions</PanelTitle>
        <button type="button" className="af-btn af-btn--gold" onClick={syncAllClans} disabled={syncing || clans.length === 0}>
          <RefreshCw size={18} className={syncing ? 'animate-spin af-spin' : ''} aria-hidden="true" />
          {syncing ? 'Syncing all clans…' : 'Sync all clans'}
        </button>
      </section>

      <section className="af-panel p-5 md:p-6">
        <PanelTitle>Recent clan activity</PanelTitle>
        {clans.length === 0 ? (
          <p className="font-bold" style={{ color: '#c9d4ee' }}>
            No clans registered yet. Add one in the Clans tab.
          </p>
        ) : (
          <div className="space-y-3">
            {clans.slice(0, 5).map((clan) => (
              <div key={clan._id} className="af-inset p-3 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3 min-w-0">
                  {clan.cachedApiData?.badgeUrls?.small && (
                    <img src={clan.cachedApiData.badgeUrls.small} alt="" width={40} height={40} className="w-10 h-10" />
                  )}
                  <div className="min-w-0">
                    <div className="font-extrabold truncate" style={{ color: '#ffe08a' }}>{clan.name}</div>
                    <div className="text-sm font-bold" style={{ color: '#c9d4ee' }}>
                      Last synced {formatRelativeTime(clan.lastSyncedAt)}
                    </div>
                  </div>
                </div>
                <div className="text-right font-bold">
                  <div>{clan.cachedApiData?.members || 0} members</div>
                  <div className="text-sm" style={{ color: 'var(--af-gold)' }}>
                    {formatNumber(clan.cachedApiData?.clanPoints || 0)} points
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Clans                                                              */
/* ------------------------------------------------------------------ */

function ClansTab({ isAdmin, ui }) {
  const [clans, setClans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingClan, setEditingClan] = useState(null);
  const [syncingId, setSyncingId] = useState(null);

  const fetchClans = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.getClans();
      setClans(response.data.data || []);
    } catch (err) {
      console.error(err);
      setError('We could not load the clans. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClans();
  }, [fetchClans]);

  const handleSync = async (clan) => {
    setSyncingId(clan._id);
    try {
      await api.syncClan(clan._id);
      await fetchClans();
      ui.notify(`${clan.name} synced.`);
    } catch (err) {
      ui.notify(`Could not sync ${clan.name}: ${errMsg(err, 'unknown error')}`, 'error');
    } finally {
      setSyncingId(null);
    }
  };

  const handleDelete = async (clan) => {
    const ok = await ui.confirm({
      title: 'Delete clan',
      message: `Delete "${clan.name}"? This can't be undone.`,
      confirmLabel: 'Delete clan',
    });
    if (!ok) return;

    try {
      await api.deleteClan(clan._id);
      await fetchClans();
      ui.notify(`${clan.name} deleted.`);
    } catch (err) {
      ui.notify(`Could not delete ${clan.name}: ${errMsg(err, 'unknown error')}`, 'error');
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorPanel message={error} onRetry={fetchClans} />;

  return (
    <section className="af-panel af-pop p-5 md:p-6">
      <PanelTitle
        icon={Shield}
        right={
          <button type="button" className="af-btn af-btn--gold" onClick={() => setShowAddModal(true)}>
            <Plus size={18} aria-hidden="true" />
            Add clan
          </button>
        }
      >
        Manage clans
      </PanelTitle>

      {clans.length === 0 ? (
        <div className="af-inset p-8 text-center">
          <Shield className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--af-gold)', opacity: 0.7 }} aria-hidden="true" />
          <p className="font-bold" style={{ color: '#c9d4ee' }}>
            No clans yet. Add one with its clan tag.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="af-table">
            <thead>
              <tr>
                <th scope="col">Clan</th>
                <th scope="col">Tag</th>
                <th scope="col">Members</th>
                <th scope="col">Status</th>
                <th scope="col">Last synced</th>
                <th scope="col" style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clans.map((clan) => (
                <tr key={clan._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {clan.cachedApiData?.badgeUrls?.small && (
                        <img src={clan.cachedApiData.badgeUrls.small} alt="" width={32} height={32} className="w-8 h-8" />
                      )}
                      <span style={{ color: '#ffe08a' }}>{clan.name}</span>
                      {clan.isMainClan && <span className="af-pill af-pill--gold">Main</span>}
                    </div>
                  </td>
                  <td style={{ color: '#c9d4ee' }}>{clan.cachedApiData?.tag || '—'}</td>
                  <td>{clan.cachedApiData?.members || 0}</td>
                  <td>
                    <span className={`af-pill ${clan.isActive ? 'af-pill--on' : ''}`}>
                      {clan.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td style={{ color: '#c9d4ee' }}>{formatRelativeTime(clan.lastSyncedAt)}</td>
                  <td>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        className="af-icon-btn"
                        onClick={() => handleSync(clan)}
                        disabled={syncingId === clan._id}
                        aria-label={`Sync ${clan.name}`}
                        title="Sync clan data"
                      >
                        <RefreshCw size={18} className={syncingId === clan._id ? 'animate-spin af-spin' : ''} />
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            className="af-icon-btn"
                            onClick={() => setEditingClan(clan)}
                            aria-label={`Edit ${clan.name}`}
                            title="Edit clan"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            type="button"
                            className="af-icon-btn af-icon-btn--danger"
                            onClick={() => handleDelete(clan)}
                            aria-label={`Delete ${clan.name}`}
                            title="Delete clan"
                          >
                            <Trash2 size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAddModal && (
        <AddClanModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchClans();
            ui.notify('Clan registered.');
          }}
        />
      )}
      {editingClan && (
        <EditClanModal
          clan={editingClan}
          onClose={() => setEditingClan(null)}
          onSuccess={() => {
            setEditingClan(null);
            fetchClans();
            ui.notify('Clan updated.');
          }}
        />
      )}
    </section>
  );
}

function AddClanModal({ onClose, onSuccess }) {
  const [clanTag, setClanTag] = useState('');
  const [isMainClan, setIsMainClan] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!clanTag.trim()) {
      setError('Enter a clan tag, for example #2PP.');
      return;
    }

    setLoading(true);
    try {
      await api.createClan({ clanTag: clanTag.trim(), isMainClan });
      onSuccess();
    } catch (err) {
      setError(errMsg(err, 'We could not register this clan. Check the tag and try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose} title="Register clan by tag">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Banner tone="error" icon={AlertCircle}>{error}</Banner>}

        <Banner>
          Enter a clan tag (for example #2PP or 2PP). The clan data is fetched from the official Clash of Clans API and registered to Always Filipino.
        </Banner>

        <div>
          <label htmlFor="add-clan-tag" className="af-label">Clan tag</label>
          <input
            id="add-clan-tag"
            type="text"
            value={clanTag}
            onChange={(e) => setClanTag(e.target.value.toUpperCase())}
            className="af-input"
            placeholder="#2PP"
            disabled={loading}
            autoComplete="off"
            spellCheck={false}
            required
          />
          <p className="af-help">The # is optional.</p>
        </div>

        <label className="af-inset af-check">
          <input type="checkbox" checked={isMainClan} onChange={(e) => setIsMainClan(e.target.checked)} disabled={loading} />
          Set as main clan
        </label>
        {isMainClan && (
          <Banner tone="warn" icon={AlertCircle}>
            This makes it the main clan for Always Filipino. Only one main clan is allowed.
          </Banner>
        )}

        <FormActions onCancel={onClose} loading={loading} submitLabel="Register clan" loadingLabel="Registering…" />
      </form>
    </Modal>
  );
}

function EditClanModal({ clan, onClose, onSuccess }) {
  const [customDescription, setCustomDescription] = useState(clan.customDescription || '');
  const [isMainClan, setIsMainClan] = useState(clan.isMainClan || false);
  const [isActive, setIsActive] = useState(clan.isActive);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.updateClan(clan._id, {
        customDescription: customDescription.trim() || undefined,
        isMainClan,
        isActive,
      });
      onSuccess();
    } catch (err) {
      setError(errMsg(err, 'We could not save your changes. Try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose} title={`Edit ${clan.name}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Banner tone="error" icon={AlertCircle}>{error}</Banner>}

        <div className="af-inset p-3 flex items-center gap-3">
          {clan.cachedApiData?.badgeUrls?.small && (
            <img src={clan.cachedApiData.badgeUrls.small} alt="" width={40} height={40} className="w-10 h-10" />
          )}
          <div>
            <div className="font-extrabold" style={{ color: '#ffe08a' }}>{clan.name}</div>
            <div className="text-sm font-bold" style={{ color: '#c9d4ee' }}>{clan.clanTag}</div>
          </div>
        </div>

        <div>
          <label htmlFor="edit-clan-desc" className="af-label">Custom description</label>
          <textarea
            id="edit-clan-desc"
            value={customDescription}
            onChange={(e) => setCustomDescription(e.target.value)}
            className="af-input"
            rows={4}
            placeholder="Optional description for your community"
            disabled={loading}
          />
        </div>

        <label className="af-inset af-check">
          <input type="checkbox" checked={isMainClan} onChange={(e) => setIsMainClan(e.target.checked)} disabled={loading} />
          Set as main clan
        </label>
        <label className="af-inset af-check">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} disabled={loading} />
          Clan is active and visible
        </label>

        <FormActions onCancel={onClose} loading={loading} submitLabel="Save changes" loadingLabel="Saving…" />
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/*  Organization                                                       */
/* ------------------------------------------------------------------ */

function Field({ label, children }) {
  return (
    <div>
      <dt className="font-extrabold text-sm" style={{ color: 'var(--af-gold)' }}>{label}</dt>
      <dd className="font-bold mt-0.5">{children}</dd>
    </div>
  );
}

function OrganizationTab({ isAdmin, ui }) {
  const [organization, setOrganization] = useState(null);
  const [clans, setClans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [description, setDescription] = useState('');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [orgResponse, clansResponse] = await Promise.all([api.getOrganizations(), api.getClans()]);
      const org = orgResponse.data.data?.[0] || orgResponse.data?.[0] || null;
      setOrganization(org);
      setClans(clansResponse.data.data || []);
      setDescription(org?.description || '');
    } catch (err) {
      console.error('Failed to fetch organization data:', err);
      setError('We could not load the organization. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!organization) return;
    setSaving(true);
    try {
      await api.updateOrganization(organization._id, { description });
      await fetchData();
      setEditing(false);
      ui.notify('Organization description updated.');
    } catch (err) {
      ui.notify(`Could not update the organization: ${errMsg(err, 'unknown error')}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorPanel message={error} onRetry={fetchData} />;

  const mainClan = clans.find((clan) => clan.isMainClan);

  return (
    <section className="af-panel af-pop p-5 md:p-6">
      <PanelTitle
        icon={Users}
        right={
          isAdmin &&
          organization &&
          !editing && (
            <button type="button" className="af-btn af-btn--gold" onClick={() => setEditing(true)}>
              <Edit2 size={18} aria-hidden="true" />
              Edit description
            </button>
          )
        }
      >
        Organization
      </PanelTitle>

      {!organization ? (
        <Banner tone="warn" icon={AlertCircle}>
          <p className="font-extrabold">Organization not set up</p>
          <p className="mt-1">
            Run the seed script in the server folder: <code className="px-1.5 py-0.5 rounded" style={{ background: 'rgba(0,0,0,.35)' }}>npm run seed</code>
          </p>
        </Banner>
      ) : editing ? (
        <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
          <Banner>The organization name &quot;Always Filipino&quot; is permanent. You can only edit the description.</Banner>

          <div>
            <label htmlFor="org-name" className="af-label">Organization name</label>
            <input id="org-name" type="text" value="Always Filipino" className="af-input" disabled readOnly />
          </div>

          <div>
            <label htmlFor="org-desc" className="af-label">Description</label>
            <textarea
              id="org-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="af-input"
              rows={4}
              placeholder="Describe the Always Filipino community"
              disabled={saving}
            />
          </div>

          <FormActions
            onCancel={() => {
              setEditing(false);
              setDescription(organization.description || '');
            }}
            loading={saving}
            submitLabel="Save"
            loadingLabel="Saving…"
          />
        </form>
      ) : (
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="Organization name">
            <span className="af-display text-2xl" style={{ textShadow: 'none' }}>Always Filipino</span>
          </Field>
          <Field label="Status">
            <span className={`af-pill ${organization.isActive ? 'af-pill--on' : ''}`}>
              {organization.isActive ? 'Active' : 'Inactive'}
            </span>
          </Field>
          <Field label="Slug">
            <span className="font-mono">{organization.slug}</span>
          </Field>
          <Field label="Total clans">{clans.length}</Field>
          <div className="md:col-span-2">
            <Field label="Description">
              <span style={{ color: '#e7ecf9' }}>{organization.description || 'No description set.'}</span>
            </Field>
          </div>
          {mainClan && (
            <div className="md:col-span-2">
              <Field label="Main clan">
                <div className="af-inset p-3 inline-flex items-center gap-3 mt-1">
                  {mainClan.cachedApiData?.badgeUrls?.small && (
                    <img src={mainClan.cachedApiData.badgeUrls.small} alt="" width={40} height={40} className="w-10 h-10" />
                  )}
                  <div>
                    <div style={{ color: '#ffe08a' }}>{mainClan.name}</div>
                    <div className="text-sm" style={{ color: '#c9d4ee' }}>{mainClan.clanTag}</div>
                  </div>
                </div>
              </Field>
            </div>
          )}
          <Field label="Created">{new Date(organization.createdAt).toLocaleString()}</Field>
        </dl>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Announcements                                                      */
/* ------------------------------------------------------------------ */

function AnnouncementsTab({ ui }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  const fetchAnnouncements = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.getAnnouncements();
      setAnnouncements(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch announcements:', err);
      setError('We could not load announcements. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleDelete = async (announcement) => {
    const ok = await ui.confirm({
      title: 'Delete announcement',
      message: `Delete "${announcement.title}"? This can't be undone.`,
      confirmLabel: 'Delete',
    });
    if (!ok) return;

    try {
      await api.deleteAnnouncement(announcement._id);
      await fetchAnnouncements();
      ui.notify('Announcement deleted.');
    } catch (err) {
      ui.notify(`Could not delete the announcement: ${errMsg(err, 'unknown error')}`, 'error');
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorPanel message={error} onRetry={fetchAnnouncements} />;

  return (
    <section className="af-panel af-pop p-5 md:p-6">
      <PanelTitle
        icon={Bell}
        right={
          <button type="button" className="af-btn af-btn--gold" onClick={() => setShowAddModal(true)}>
            <Plus size={18} aria-hidden="true" />
            New announcement
          </button>
        }
      >
        Announcements
      </PanelTitle>

      {announcements.length === 0 ? (
        <div className="af-inset p-8 text-center">
          <Bell className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--af-gold)', opacity: 0.7 }} aria-hidden="true" />
          <p className="font-bold" style={{ color: '#c9d4ee' }}>
            No announcements yet. Create one to show a message to visitors.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map((announcement) => (
            <article key={announcement._id} className="af-inset p-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center flex-wrap gap-2 mb-1">
                  <h3 className="af-display text-xl" style={{ textShadow: 'none', color: 'var(--af-gold)' }}>
                    {announcement.title}
                  </h3>
                  <span className={`af-pill af-pill--${announcement.type}`}>{announcement.type}</span>
                  {announcement.isPinned && (
                    <span className="af-pill af-pill--gold inline-flex items-center gap-1">
                      <Pin size={11} aria-hidden="true" /> Pinned
                    </span>
                  )}
                </div>
                <p className="font-bold" style={{ color: '#e7ecf9' }}>{announcement.content}</p>
                <p className="text-sm font-bold mt-2" style={{ color: '#c9d4ee' }}>
                  Created {formatRelativeTime(announcement.createdAt)}
                </p>
              </div>
              <button
                type="button"
                className="af-icon-btn af-icon-btn--danger shrink-0"
                onClick={() => handleDelete(announcement)}
                aria-label={`Delete announcement ${announcement.title}`}
              >
                <Trash2 size={18} />
              </button>
            </article>
          ))}
        </div>
      )}

      {showAddModal && (
        <AddAnnouncementModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchAnnouncements();
            ui.notify('Announcement created.');
          }}
        />
      )}
    </section>
  );
}

function AddAnnouncementModal({ onClose, onSuccess }) {
  const [formData, setFormData] = useState({ title: '', content: '', type: 'info', isPinned: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (e) =>
    setFormData({ ...formData, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim() || !formData.content.trim()) {
      setError('Add a title and some content.');
      return;
    }

    setLoading(true);
    try {
      await api.createAnnouncement(formData);
      onSuccess();
    } catch (err) {
      setError(errMsg(err, 'We could not create the announcement. Try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose} title="New announcement">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Banner tone="error" icon={AlertCircle}>{error}</Banner>}

        <div>
          <label htmlFor="ann-title" className="af-label">Title</label>
          <input id="ann-title" type="text" value={formData.title} onChange={set('title')} className="af-input" disabled={loading} />
        </div>

        <div>
          <label htmlFor="ann-content" className="af-label">Content</label>
          <textarea id="ann-content" value={formData.content} onChange={set('content')} className="af-input" rows={4} disabled={loading} />
        </div>

        <div>
          <label htmlFor="ann-type" className="af-label">Type</label>
          <select id="ann-type" value={formData.type} onChange={set('type')} className="af-input" disabled={loading}>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="success">Success</option>
            <option value="error">Error</option>
            <option value="event">Event</option>
          </select>
        </div>

        <label className="af-inset af-check">
          <input type="checkbox" checked={formData.isPinned} onChange={set('isPinned')} disabled={loading} />
          Pin announcement
        </label>

        <FormActions onCancel={onClose} loading={loading} submitLabel="Create" loadingLabel="Creating…" />
      </form>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */
/*  Synchronization                                                    */
/* ------------------------------------------------------------------ */

function SyncTab({ isAdmin, ui }) {
  const [scheduledJobs, setScheduledJobs] = useState(null);
  const [syncErrors, setSyncErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const refreshTimer = useRef(null);

  const fetchSyncData = useCallback(async () => {
    try {
      const [, jobsRes, errorsRes] = await Promise.all([
        api.getSyncStatus(),
        api.getScheduledJobs(),
        api.getSyncErrors(),
      ]);
      setScheduledJobs(jobsRes.data);
      setSyncErrors(errorsRes.data.errors || []);
    } catch (err) {
      console.error('Failed to fetch sync data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSyncData();
    const interval = setInterval(fetchSyncData, 30000); // auto-refresh every 30 seconds
    return () => {
      clearInterval(interval);
      clearTimeout(refreshTimer.current);
    };
  }, [fetchSyncData]);

  const handleSync = async (type) => {
    setSyncing(true);
    try {
      let response;
      if (type === 'clans') response = await api.syncAllClans();
      else if (type === 'players') response = await api.syncAllPlayers();
      else response = await api.syncFull();

      ui.notify(response.data.message || 'Sync started.');
      refreshTimer.current = setTimeout(fetchSyncData, 2000);
    } catch (err) {
      ui.notify(`Sync failed: ${errMsg(err, 'unknown error')}`, 'error');
    } finally {
      setSyncing(false);
    }
  };

  if (loading) return <Loading rows={4} />;

  const busy = syncing || scheduledJobs?.isRunning;
  const lastSync = (key) => (scheduledJobs?.lastSync?.[key] ? formatRelativeTime(scheduledJobs.lastSync[key]) : 'Never');

  return (
    <div className="space-y-6 af-pop">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="af-display text-3xl">Data synchronization</h2>
        <button type="button" className="af-btn af-btn--plain af-btn--sm" onClick={fetchSyncData}>
          <RefreshCw size={16} aria-hidden="true" />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <section className="af-panel p-5">
          <h3 className="af-display text-xl flex items-center gap-2 mb-3">
            <Clock size={20} style={{ color: 'var(--af-gold)' }} aria-hidden="true" /> Last sync
          </h3>
          <dl className="space-y-3">
            <Field label="Full sync">{lastSync('full')}</Field>
            <Field label="Clans">{lastSync('clans')}</Field>
            <Field label="Players">{lastSync('players')}</Field>
          </dl>
        </section>

        <section className="af-panel p-5">
          <h3 className="af-display text-xl flex items-center gap-2 mb-3">
            <Info size={20} style={{ color: 'var(--af-gold)' }} aria-hidden="true" /> Status
          </h3>
          <dl className="space-y-3">
            <Field label="Status">
              <span style={{ color: scheduledJobs?.isRunning ? '#ffd45e' : 'var(--af-green)' }}>
                {scheduledJobs?.isRunning ? 'Running…' : 'Idle'}
              </span>
            </Field>
            <Field label="Scheduled jobs">{scheduledJobs?.jobs?.length || 0} active</Field>
            <Field label="Recent errors">
              <span style={{ color: syncErrors.length > 0 ? '#ff8a82' : 'var(--af-green)' }}>
                {syncErrors.length} {syncErrors.length === 1 ? 'error' : 'errors'}
              </span>
            </Field>
          </dl>
        </section>

        <section className="af-panel p-5">
          <h3 className="af-display text-xl mb-3">Scheduled jobs</h3>
          {scheduledJobs?.jobs?.length ? (
            <ul className="space-y-2">
              {scheduledJobs.jobs.map((job, index) => (
                <li key={index} className="flex items-center gap-2 font-bold text-sm">
                  <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--af-green)' }} aria-hidden="true" />
                  {job}
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-bold text-sm" style={{ color: '#c9d4ee' }}>No scheduled jobs.</p>
          )}
        </section>
      </div>

      <section className="af-panel p-5 md:p-6">
        <PanelTitle icon={RefreshCw}>Manual sync</PanelTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button type="button" className="af-btn af-btn--gold py-3" onClick={() => handleSync('clans')} disabled={busy}>
            <Shield size={18} aria-hidden="true" /> Sync all clans
          </button>
          <button type="button" className="af-btn af-btn--gold py-3" onClick={() => handleSync('players')} disabled={busy}>
            <Users size={18} aria-hidden="true" /> Sync all players
          </button>
          {isAdmin && (
            <button type="button" className="af-btn af-btn--gold py-3" onClick={() => handleSync('full')} disabled={busy}>
              <RefreshCw size={18} aria-hidden="true" /> Full sync
            </button>
          )}
        </div>
        <p className="mt-4 text-sm font-bold" style={{ color: '#c9d4ee' }}>
          Manual syncs run in the background. Watch the status above for progress.
        </p>
      </section>

      {syncErrors.length > 0 && (
        <section className="af-panel p-5 md:p-6" style={{ borderColor: '#7d1f1b' }}>
          <PanelTitle icon={AlertCircle}>Recent sync errors</PanelTitle>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {syncErrors.map((error, index) => (
              <div key={index} className="af-inset p-3" style={{ borderColor: '#7d1f1b' }}>
                <div className="flex justify-between items-start gap-3 mb-1">
                  <span className="font-extrabold" style={{ color: 'var(--af-gold)' }}>{error.source}</span>
                  <span className="text-xs font-bold" style={{ color: '#c9d4ee' }}>{formatRelativeTime(error.timestamp)}</span>
                </div>
                <div className="text-sm font-bold" style={{ color: '#ffb3ad' }}>{error.message}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="af-panel p-5 md:p-6">
        <h3 className="af-display text-xl mb-3">Sync schedule</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Clans">Every 30 minutes</Field>
          <Field label="Players">Every hour</Field>
          <Field label="Full sync">Every 6 hours</Field>
        </dl>
        <p className="mt-4 text-sm font-bold" style={{ color: '#c9d4ee' }}>
          Automatic syncs keep clan and player data up to date with the Clash of Clans API. Run a manual sync any time to refresh now.
        </p>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Giveaways                                                           */
/* ------------------------------------------------------------------ */

function GiveawaysTab({ isAdmin, ui }) {
  const [giveaways, setGiveaways] = useState([]);
  const [clans, setClans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState(null);
  const [entriesFor, setEntriesFor] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [gRes, cRes] = await Promise.all([api.getAllGiveaways(), api.getClans()]);
      setGiveaways(gRes.data.data || []);
      setClans(cRes.data.data || []);
    } catch (err) {
      console.error('Failed to fetch giveaways:', err);
      setError('We could not load giveaways. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDraw = async (g) => {
    const ok = await ui.confirm({
      title: 'Draw winners',
      message: `Randomly draw ${g.numWinners} winner${g.numWinners > 1 ? 's' : ''} for "${g.title}" from ${g.entryCount} entries? This also closes the giveaway.`,
      confirmLabel: 'Draw winners',
    });
    if (!ok) return;
    setBusyId(g._id);
    try {
      const res = await api.drawGiveawayWinners(g._id);
      const names = (res.data.data?.winners || []).map((w) => w.playerName).join(', ');
      await fetchData();
      ui.notify(names ? `Winner(s): ${names}` : 'Winners drawn.');
    } catch (err) {
      ui.notify(`Could not draw winners: ${errMsg(err, 'unknown error')}`, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleReroll = async (g) => {
    const hadWinners = g.winners?.length > 0;
    const ok = await ui.confirm({
      title: 'Reroll winners',
      message: hadWinners
        ? `Discard the current winner${g.winners.length > 1 ? 's' : ''} and randomly draw ${g.numWinners} new winner${g.numWinners > 1 ? 's' : ''} for "${g.title}" from its ${g.entryCount} entries?`
        : `Randomly draw ${g.numWinners} winner${g.numWinners > 1 ? 's' : ''} for "${g.title}" from its ${g.entryCount} entries?`,
      confirmLabel: 'Reroll',
    });
    if (!ok) return;
    setBusyId(g._id);
    try {
      const res = await api.drawGiveawayWinners(g._id);
      const names = (res.data.data?.winners || []).map((w) => w.playerName).join(', ');
      await fetchData();
      ui.notify(names ? `New winner(s): ${names}` : 'Winners rerolled.');
    } catch (err) {
      ui.notify(`Could not reroll: ${errMsg(err, 'unknown error')}`, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleEnd = async (g) => {
    const ok = await ui.confirm({
      title: 'Close giveaway',
      message: `Close "${g.title}"? No more entries will be accepted.`,
      confirmLabel: 'Close giveaway',
    });
    if (!ok) return;
    setBusyId(g._id);
    try {
      await api.endGiveaway(g._id);
      await fetchData();
      ui.notify('Giveaway closed.');
    } catch (err) {
      ui.notify(`Could not close it: ${errMsg(err, 'unknown error')}`, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (g) => {
    const ok = await ui.confirm({
      title: 'Delete giveaway',
      message: `Delete "${g.title}"? This removes all its entries and can't be undone.`,
      confirmLabel: 'Delete',
    });
    if (!ok) return;
    try {
      await api.deleteGiveaway(g._id);
      await fetchData();
      ui.notify('Giveaway deleted.');
    } catch (err) {
      ui.notify(`Could not delete it: ${errMsg(err, 'unknown error')}`, 'error');
    }
  };

  if (!isAdmin) {
    return (
      <Banner tone="warn" icon={AlertCircle}>
        Giveaways are managed by administrators.
      </Banner>
    );
  }

  if (loading) return <Loading />;
  if (error) return <ErrorPanel message={error} onRetry={fetchData} />;

  return (
    <section className="af-panel af-pop p-5 md:p-6">
      <PanelTitle
        icon={Gift}
        right={
          <button type="button" className="af-btn af-btn--gold" onClick={() => setShowCreate(true)}>
            <Plus size={18} aria-hidden="true" />
            New giveaway
          </button>
        }
      >
        Giveaways
      </PanelTitle>

      {giveaways.length === 0 ? (
        <div className="af-inset p-8 text-center">
          <Gift className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--af-gold)', opacity: 0.7 }} aria-hidden="true" />
          <p className="font-bold" style={{ color: '#c9d4ee' }}>
            No giveaways yet. Start one and pick which clan&apos;s members can enter.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {giveaways.map((g) => {
            const ended = g.status === 'ended';
            return (
              <article key={g._id} className="af-inset p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2 mb-1">
                      <h3 className="af-display text-xl" style={{ textShadow: 'none', color: 'var(--af-gold)' }}>
                        {g.title}
                      </h3>
                      <span className={`af-pill ${ended ? '' : 'af-pill--on'}`}>{ended ? 'Ended' : 'Live'}</span>
                    </div>
                    <p className="font-bold" style={{ color: '#ffe08a' }}>
                      <Trophy className="w-4 h-4 inline mr-1 -mt-0.5" aria-hidden="true" />{g.prize}
                    </p>
                    {g.description && (
                      <p className="text-sm font-semibold mt-1" style={{ color: '#c9d4ee' }}>{g.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-sm font-bold" style={{ color: '#c9d4ee' }}>
                      <span className="af-pill">{g.entryCount} entries</span>
                      {g.eligibleClans?.map((c) => (
                        <span key={c.tag} className="af-pill" style={{ background: '#3d7fd1' }}>{c.name}</span>
                      ))}
                      {g.numWinners > 1 && <span className="af-pill af-pill--gold">{g.numWinners} winners</span>}
                      {g.endAt && <span>Ends {new Date(g.endAt).toLocaleString()}</span>}
                    </div>
                    {g.winners?.length > 0 && (
                      <p className="text-sm font-bold mt-2" style={{ color: 'var(--af-green)' }}>
                        <Trophy className="w-4 h-4 inline mr-1 -mt-0.5" aria-hidden="true" />
                        Winner{g.winners.length > 1 ? 's' : ''}: {g.winners.map((w) => w.playerName).join(', ')}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-3">
                  <button type="button" className="af-btn af-btn--plain af-btn--sm" onClick={() => setEntriesFor(g)}>
                    <Users size={16} aria-hidden="true" /> Entries ({g.entryCount})
                  </button>
                  {!ended && (
                    <button type="button" className="af-btn af-btn--gold af-btn--sm" onClick={() => handleDraw(g)} disabled={busyId === g._id || g.entryCount === 0}>
                      <Trophy size={16} aria-hidden="true" /> Draw winner{g.numWinners > 1 ? 's' : ''}
                    </button>
                  )}
                  {!ended && (
                    <button type="button" className="af-btn af-btn--plain af-btn--sm" onClick={() => handleEnd(g)} disabled={busyId === g._id}>
                      <Clock size={16} aria-hidden="true" /> Close
                    </button>
                  )}
                  {ended && g.entryCount > 0 && (
                    <button type="button" className="af-btn af-btn--gold af-btn--sm" onClick={() => handleReroll(g)} disabled={busyId === g._id}>
                      <RefreshCw size={16} className={busyId === g._id ? 'animate-spin af-spin' : ''} aria-hidden="true" /> {g.winners?.length > 0 ? 'Reroll' : 'Draw winners'}
                    </button>
                  )}
                  <button type="button" className="af-btn af-btn--plain af-btn--sm" onClick={() => setEditing(g)}>
                    <Edit2 size={16} aria-hidden="true" /> Edit
                  </button>
                  <button type="button" className="af-btn af-btn--red af-btn--sm" onClick={() => handleDelete(g)}>
                    <Trash2 size={16} aria-hidden="true" /> Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showCreate && (
        <GiveawayModal
          clans={clans}
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false);
            fetchData();
            ui.notify('Giveaway started.');
          }}
        />
      )}
      {editing && (
        <GiveawayModal
          clans={clans}
          giveaway={editing}
          onClose={() => setEditing(null)}
          onSuccess={() => {
            setEditing(null);
            fetchData();
            ui.notify('Giveaway updated.');
          }}
        />
      )}
      {entriesFor && <GiveawayEntriesModal giveaway={entriesFor} onClose={() => setEntriesFor(null)} />}
    </section>
  );
}

function GiveawayModal({ clans, giveaway, onClose, onSuccess }) {
  const editMode = !!giveaway;
  const toLocalInput = (d) => {
    if (!d) return '';
    const dt = new Date(d);
    const off = dt.getTimezoneOffset();
    return new Date(dt.getTime() - off * 60000).toISOString().slice(0, 16);
  };

  const [title, setTitle] = useState(giveaway?.title || '');
  const [prize, setPrize] = useState(giveaway?.prize || '');
  const [description, setDescription] = useState(giveaway?.description || '');
  const [numWinners, setNumWinners] = useState(giveaway?.numWinners || 1);
  const [endAt, setEndAt] = useState(toLocalInput(giveaway?.endAt));
  const [eligible, setEligible] = useState(
    () => new Set((giveaway?.eligibleClanTags || giveaway?.eligibleClans?.map((c) => c.tag) || []))
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleClan = (tag) => {
    setEligible((prev) => {
      const next = new Set(prev);
      next.has(tag) ? next.delete(tag) : next.add(tag);
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title.trim() || !prize.trim()) {
      setError('Add a title and a prize.');
      return;
    }
    if (eligible.size === 0) {
      setError('Select at least one eligible clan.');
      return;
    }

    const payload = {
      title: title.trim(),
      prize: prize.trim(),
      description: description.trim(),
      numWinners: Math.max(1, parseInt(numWinners, 10) || 1),
      endAt: endAt ? new Date(endAt).toISOString() : null,
      eligibleClanTags: Array.from(eligible),
    };

    setLoading(true);
    try {
      if (editMode) await api.updateGiveaway(giveaway._id, payload);
      else await api.createGiveaway(payload);
      onSuccess();
    } catch (err) {
      setError(errMsg(err, 'We could not save the giveaway. Try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal onClose={onClose} title={editMode ? 'Edit giveaway' : 'Start a giveaway'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Banner tone="error" icon={AlertCircle}>{error}</Banner>}

        <div>
          <label htmlFor="gv-title" className="af-label">Title</label>
          <input id="gv-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="af-input" placeholder="e.g. Gold Pass Giveaway" disabled={loading} />
        </div>

        <div>
          <label htmlFor="gv-prize" className="af-label">Prize</label>
          <input id="gv-prize" type="text" value={prize} onChange={(e) => setPrize(e.target.value)} className="af-input" placeholder="e.g. 1x Gold Pass" disabled={loading} />
        </div>

        <div>
          <label htmlFor="gv-desc" className="af-label">Description (optional)</label>
          <textarea id="gv-desc" value={description} onChange={(e) => setDescription(e.target.value)} className="af-input" rows={3} placeholder="Rules, how winners are picked, etc." disabled={loading} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="gv-winners" className="af-label">Number of winners</label>
            <input id="gv-winners" type="number" min={1} value={numWinners} onChange={(e) => setNumWinners(e.target.value)} className="af-input" disabled={loading} />
          </div>
          <div>
            <label htmlFor="gv-end" className="af-label">Ends (optional)</label>
            <input id="gv-end" type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} className="af-input" disabled={loading} />
          </div>
        </div>

        <div>
          <span className="af-label">Eligible clans</span>
          <p className="af-help mb-2">Only current members of the clans you tick can enter. Verified by their in-game token.</p>
          {clans.length === 0 ? (
            <Banner tone="warn" icon={AlertCircle}>Register a clan first (Clans tab).</Banner>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {clans.map((clan) => {
                const tag = (clan.cachedApiData?.tag || clan.clanTag || '').toUpperCase();
                return (
                  <label key={clan._id} className="af-inset af-check">
                    <input type="checkbox" checked={eligible.has(tag)} onChange={() => toggleClan(tag)} disabled={loading} />
                    <span className="flex items-center gap-2">
                      {clan.cachedApiData?.badgeUrls?.small && (
                        <img src={clan.cachedApiData.badgeUrls.small} alt="" width={24} height={24} className="w-6 h-6" />
                      )}
                      {clan.name}
                      {clan.isMainClan && <span className="af-pill af-pill--gold">Main</span>}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <FormActions onCancel={onClose} loading={loading} submitLabel={editMode ? 'Save changes' : 'Start giveaway'} loadingLabel="Saving…" />
      </form>
    </Modal>
  );
}

function GiveawayEntriesModal({ giveaway, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const res = await api.getGiveawayEntries(giveaway._id);
        if (!cancelled) setData(res.data.data);
      } catch (err) {
        if (!cancelled) setError(errMsg(err, 'Could not load entries.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [giveaway._id]);

  const winnerTags = new Set((data?.winners || []).map((w) => (w.playerTag || '').toUpperCase()));

  return (
    <Modal onClose={onClose} title={`Entries — ${giveaway.title}`}>
      {loading ? (
        <Loading rows={3} />
      ) : error ? (
        <Banner tone="error" icon={AlertCircle}>{error}</Banner>
      ) : !data?.entries?.length ? (
        <p className="font-bold" style={{ color: '#c9d4ee' }}>No entries yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="af-table">
            <thead>
              <tr>
                <th scope="col">Player</th>
                <th scope="col">Tag</th>
                <th scope="col">Clan</th>
                <th scope="col">TH</th>
              </tr>
            </thead>
            <tbody>
              {data.entries.map((e) => {
                const won = winnerTags.has((e.playerTag || '').toUpperCase());
                return (
                  <tr key={e.playerTag}>
                    <td style={{ color: won ? 'var(--af-gold)' : '#ffe08a' }}>
                      {won && <Trophy className="w-4 h-4 inline mr-1 -mt-0.5" aria-hidden="true" />}
                      {e.playerName}
                    </td>
                    <td style={{ color: '#c9d4ee' }}>{e.playerTag}</td>
                    <td style={{ color: '#c9d4ee' }}>{e.clanName || '—'}</td>
                    <td>{e.townHallLevel || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}

export default AdminPage;