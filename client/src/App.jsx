import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import apiService from './services/api';
import { setFavicon, clanBadgeFromClan } from './utils/favicon';
import MainLayout from './layouts/MainLayout';
import { ProtectedRoute } from './components';
import HomePage from './pages/HomePage';
import ClansPage from './pages/ClansPage';
import ClanProfilePage from './pages/ClanProfilePage';
import PlayerProfilePage from './pages/PlayerProfilePage';
import LeaderboardsPage from './pages/LeaderboardsPage';
import GoldPassPage from './pages/GoldPassPage';
import NewsPage from './pages/NewsPage';
import JoinPage from './pages/JoinPage';
import GiveawayPage from './pages/GiveawayPage';
import ClanWarPage from './pages/ClanWarPage';
import WarOpponentPage from './pages/WarOpponentPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  // Swap the browser-tab favicon to the main clan's badge once it's known.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiService.getClans();
        const clans = res?.data?.data || [];
        const main = clans.find((c) => c.isMainClan) || clans[0];
        const badge = clanBadgeFromClan(main);
        if (!cancelled && badge) setFavicon(badge);
      } catch {
        /* keep the default favicon if the clan list can't be reached */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Routes>
      {/* Standalone pages (no public site header/footer) */}
      <Route path="/login" element={<LoginPage />} />

      {/* Admin dashboard — its own shell, outside the public layout */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminPage />
          </ProtectedRoute>
        }
      />

      {/* Main layout routes */}
      <Route path="/" element={<MainLayout />}>
        <Route index element={<HomePage />} />
        <Route path="clans" element={<ClansPage />} />
        <Route path="clans/:slug" element={<ClanProfilePage />} />
        <Route path="clans/:slug/war" element={<ClanWarPage />} />
        <Route path="clans/:slug/war/opponent" element={<WarOpponentPage />} />
        <Route path="players/:tag" element={<PlayerProfilePage />} />
        <Route path="leaderboards" element={<LeaderboardsPage />} />
        <Route path="gold-pass" element={<GoldPassPage />} />
        <Route path="news" element={<NewsPage />} />
        <Route path="join" element={<JoinPage />} />
        <Route path="giveaway" element={<GiveawayPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
