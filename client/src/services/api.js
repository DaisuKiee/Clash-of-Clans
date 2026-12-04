import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { config, response } = error;

    // Some PUBLIC endpoints return 401 to mean "the in-game API token you
    // submitted is invalid/expired" — NOT "your admin session expired." These
    // must never bounce the visitor to the login page; the component shows the
    // real message ("grab a fresh token") instead.
    const url = config?.url || '';
    const isTokenVerificationCall =
      url.includes('/verify-player') || /\/giveaways\/[^/]+\/enter$/.test(url);

    // Only a 401 on a request that actually carried our auth token means the
    // admin/mod session is gone. Public calls (no Authorization header) never
    // trigger a logout redirect.
    const wasAuthenticated = !!config?.headers?.Authorization;

    if (response?.status === 401 && wasAuthenticated && !isTokenVerificationCall) {
      // A genuine expired/invalid session on a protected route — sign out.
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API methods
const apiService = {
  // Organizations (Always Filipino - read-only except description)
  getOrganizations: () => api.get('/organizations'),
  getOrganizationBySlug: (slug) => api.get(`/organizations/${slug}`),
  getOrganizationStats: (slug) => api.get(`/organizations/${slug}/stats`),
  updateOrganization: (id, data) => api.put(`/organizations/${id}`, data),

  // Clans
  getClans: (params) => api.get('/clans', { params }),
  getClanBySlug: (slug) => api.get(`/clans/slug/${slug}`),
  getClanByTag: (tag) => api.get(`/clans/tag/${tag}`),
  getClanMembers: (slug, params) => api.get(`/clans/${slug}/members`, { params }),
  getClanWar: (slug) => api.get(`/clans/${slug}/war`),
  getClanWarLeague: (slug) => api.get(`/clans/${slug}/cwl`),
  getCwlWar: (warTag) => api.get('/clans/cwl/war', { params: { warTag } }),
  getCapitalRaids: (slug, limit = 5) => api.get(`/clans/${slug}/capital`, { params: { limit } }),
  getClanHistory: (slug, days = 90) => api.get(`/clans/${slug}/history`, { params: { days } }),
  createClan: (data) => api.post('/clans', data),
  updateClan: (id, data) => api.put(`/clans/${id}`, data),
  syncClan: (id) => api.post(`/clans/${id}/sync`),
  deleteClan: (id) => api.delete(`/clans/${id}`),

  // Players
  getPlayerByTag: (tag) => api.get(`/players/${tag}`),
  getPlayerHistory: (tag, days = 90) => api.get(`/players/${tag}/history`, { params: { days } }),
  searchPlayers: (query, limit = 20) => api.get('/players/search', { params: { q: query, limit } }),
  getLeaderboard: (criteria = 'trophies', limit = 100, clanTag = null) => 
    api.get('/players/leaderboard', { params: { criteria, limit, clanTag } }),
  syncPlayer: (tag) => api.post(`/players/${tag}/sync`),
  bulkSyncPlayers: (playerTags) => api.post('/players/sync/bulk', { playerTags }),

  // Game (global CoC data)
  getGoldPass: () => api.get('/game/goldpass'),
  getNews: () => api.get('/game/news'),

  // Giveaways
  getGiveaways: () => api.get('/giveaways'),
  getGiveaway: (id) => api.get(`/giveaways/${id}`),
  enterGiveaway: (id, data) => api.post(`/giveaways/${id}/enter`, data),
  getVapidKey: () => api.get('/giveaways/vapid-public-key'),
  // admin
  getAllGiveaways: () => api.get('/giveaways/all'),
  getGiveawayEntries: (id) => api.get(`/giveaways/${id}/entries`),
  createGiveaway: (data) => api.post('/giveaways', data),
  updateGiveaway: (id, data) => api.put(`/giveaways/${id}`, data),
  endGiveaway: (id) => api.post(`/giveaways/${id}/end`),
  drawGiveawayWinners: (id) => api.post(`/giveaways/${id}/draw`),
  deleteGiveaway: (id) => api.delete(`/giveaways/${id}`),

  // Auth
  login: (credentials) => api.post('/auth/login', credentials),
  verifyPlayer: (data) => api.post('/auth/verify-player', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  updatePassword: (data) => api.put('/auth/password', data),
  getAdministrators: () => api.get('/auth/admins'),
  updateAdministrator: (id, data) => api.put(`/auth/admins/${id}`, data),
  deleteAdministrator: (id) => api.delete(`/auth/admins/${id}`),

  // Announcements
  getAnnouncements: (params) => api.get('/announcements', { params }),
  getAnnouncementById: (id) => api.get(`/announcements/${id}`),
  createAnnouncement: (data) => api.post('/announcements', data),
  updateAnnouncement: (id, data) => api.put(`/announcements/${id}`, data),
  deleteAnnouncement: (id) => api.delete(`/announcements/${id}`),

  // Synchronization
  getSyncStatus: () => api.get('/sync/status'),
  getScheduledJobs: () => api.get('/sync/jobs'),
  getSyncErrors: () => api.get('/sync/errors'),
  syncAllClans: () => api.post('/sync/clans'),
  syncAllPlayers: () => api.post('/sync/players'),
  syncFull: () => api.post('/sync/full'),
  captureSnapshot: () => api.post('/sync/snapshot'),
  syncClanByTag: (clanTag) => api.post(`/sync/clan/${clanTag}`),
  syncPlayerByTag: (playerTag) => api.post(`/sync/player/${playerTag}`),
};

export default apiService;
