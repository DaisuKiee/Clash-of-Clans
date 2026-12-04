import axios from 'axios';
import NodeCache from 'node-cache';
import config from '../config/env.js';
import logger from '../utils/logger.js';
import { encodeTag, extractErrorMessage, normalizeTag, isValidTag } from '../utils/cocApiHelper.js';

// Initialize cache
const cache = new NodeCache({
  stdTTL: config.cacheTTL,
  checkperiod: config.cacheCheckPeriod,
});

// API client configuration
const apiClient = axios.create({
  baseURL: config.cocApiBaseUrl,
  headers: {
    'Authorization': `Bearer ${config.cocApiToken}`,
    'Accept': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    logger.debug(`COC API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    logger.error('COC API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    logger.debug(`COC API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    const errorMessage = extractErrorMessage(error);
    logger.error(`COC API Error: ${errorMessage}`);
    return Promise.reject(error);
  }
);

/**
 * Make API request with caching and retry logic
 */
const makeRequest = async (endpoint, cacheKey, retries = 3) => {
  // Check cache first
  const cachedData = cache.get(cacheKey);
  if (cachedData) {
    logger.debug(`Cache hit: ${cacheKey}`);
    return cachedData;
  }

  let lastError;
  
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await apiClient.get(endpoint);
      
      // Cache successful response
      cache.set(cacheKey, response.data);
      logger.debug(`Cache set: ${cacheKey}`);
      
      return response.data;
    } catch (error) {
      lastError = error;
      
      // Don't retry on 404 (not found) or 403 (private/invalid)
      if (error.response && [404, 403].includes(error.response.status)) {
        throw error;
      }
      
      // Retry on 429 (rate limit) with exponential backoff
      if (error.response && error.response.status === 429) {
        const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
        logger.warn(`Rate limited, retrying after ${delay}ms (attempt ${attempt}/${retries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // Retry on 5xx server errors
      if (error.response && error.response.status >= 500) {
        const delay = attempt * 1000; // Linear backoff
        logger.warn(`Server error, retrying after ${delay}ms (attempt ${attempt}/${retries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // Don't retry on other errors
      throw error;
    }
  }
  
  // All retries failed
  throw lastError;
};

/**
 * COC API Service
 */
class CocApiService {
  /**
   * Get clan information
   */
  async getClan(clanTag) {
    if (!isValidTag(clanTag)) {
      throw new Error('Invalid clan tag format');
    }
    
    const normalizedTag = normalizeTag(clanTag);
    const encodedTag = encodeTag(normalizedTag);
    const endpoint = `/clans/${encodedTag}`;
    const cacheKey = `clan_${normalizedTag}`;
    
    try {
      return await makeRequest(endpoint, cacheKey);
    } catch (error) {
      throw new Error(`Failed to fetch clan: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get clan members
   */
  async getClanMembers(clanTag) {
    if (!isValidTag(clanTag)) {
      throw new Error('Invalid clan tag format');
    }
    
    const normalizedTag = normalizeTag(clanTag);
    const encodedTag = encodeTag(normalizedTag);
    const endpoint = `/clans/${encodedTag}/members`;
    const cacheKey = `clan_members_${normalizedTag}`;
    
    try {
      return await makeRequest(endpoint, cacheKey);
    } catch (error) {
      throw new Error(`Failed to fetch clan members: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get player information
   */
  async getPlayer(playerTag) {
    if (!isValidTag(playerTag)) {
      throw new Error('Invalid player tag format');
    }
    
    const normalizedTag = normalizeTag(playerTag);
    const encodedTag = encodeTag(normalizedTag);
    const endpoint = `/players/${encodedTag}`;
    const cacheKey = `player_${normalizedTag}`;
    
    try {
      return await makeRequest(endpoint, cacheKey);
    } catch (error) {
      throw new Error(`Failed to fetch player: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get current war information
   */
  async getCurrentWar(clanTag) {
    if (!isValidTag(clanTag)) {
      throw new Error('Invalid clan tag format');
    }
    
    const normalizedTag = normalizeTag(clanTag);
    const encodedTag = encodeTag(normalizedTag);
    const endpoint = `/clans/${encodedTag}/currentwar`;
    const cacheKey = `war_${normalizedTag}`;
    
    try {
      // Use shorter cache for war data (60 seconds)
      const warData = await makeRequest(endpoint, cacheKey);
      cache.ttl(cacheKey, 60);
      return warData;
    } catch (error) {
      throw new Error(`Failed to fetch current war: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get war log
   */
  async getWarLog(clanTag) {
    if (!isValidTag(clanTag)) {
      throw new Error('Invalid clan tag format');
    }
    
    const normalizedTag = normalizeTag(clanTag);
    const encodedTag = encodeTag(normalizedTag);
    const endpoint = `/clans/${encodedTag}/warlog`;
    const cacheKey = `warlog_${normalizedTag}`;
    
    try {
      return await makeRequest(endpoint, cacheKey);
    } catch (error) {
      throw new Error(`Failed to fetch war log: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get CWL (Clan War League) information
   */
  async getClanWarLeague(clanTag) {
    if (!isValidTag(clanTag)) {
      throw new Error('Invalid clan tag format');
    }
    
    const normalizedTag = normalizeTag(clanTag);
    const encodedTag = encodeTag(normalizedTag);
    const endpoint = `/clans/${encodedTag}/currentwar/leaguegroup`;
    const cacheKey = `cwl_${normalizedTag}`;
    
    try {
      return await makeRequest(endpoint, cacheKey);
    } catch (error) {
      // CWL might not be active, handle gracefully
      if (error.response && error.response.status === 404) {
        return null;
      }
      throw new Error(`Failed to fetch CWL data: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get a single Clan War League war by its war tag.
   * (CWL groups expose rounds as warTags; each is a separate war.)
   */
  async getClanWarLeagueWar(warTag) {
    if (!isValidTag(warTag)) {
      throw new Error('Invalid war tag format');
    }

    const normalizedTag = normalizeTag(warTag);
    const encodedTag = encodeTag(normalizedTag);
    const endpoint = `/clanwarleagues/wars/${encodedTag}`;
    const cacheKey = `cwlwar_${normalizedTag}`;

    try {
      const warData = await makeRequest(endpoint, cacheKey);
      cache.ttl(cacheKey, 60); // war data changes quickly during battle day
      return warData;
    } catch (error) {
      throw new Error(`Failed to fetch CWL war: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get the current Gold Pass season (global, not clan-specific).
   * Returns { startTime, endTime } in CoC timestamp format.
   */
  async getGoldPassSeason() {
    const endpoint = '/goldpass/seasons/current';
    const cacheKey = 'goldpass_current';

    try {
      // Season dates change only monthly — cache for an hour.
      const season = await makeRequest(endpoint, cacheKey);
      cache.ttl(cacheKey, 3600);
      return season;
    } catch (error) {
      throw new Error(`Failed to fetch Gold Pass season: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Verify that a player owns their account, using the short-lived API token
   * from the game (Settings → More Settings → API Token).
   *
   * This is the ONLY write-ish endpoint in the CoC API, and it changes nothing
   * in-game — it only answers "does this token belong to this player tag?".
   * Returns true when the token is valid for the tag, false otherwise.
   */
  async verifyPlayerToken(playerTag, token) {
    if (!isValidTag(playerTag)) {
      throw new Error('Invalid player tag format');
    }
    if (!token || typeof token !== 'string' || !token.trim()) {
      throw new Error('Missing player API token');
    }

    const normalizedTag = normalizeTag(playerTag);
    const encodedTag = encodeTag(normalizedTag);
    const endpoint = `/players/${encodedTag}/verifytoken`;

    try {
      // POST, and deliberately NOT cached — this is a verification action.
      const response = await apiClient.post(endpoint, { token: token.trim() });
      return response.data?.status === 'ok';
    } catch (error) {
      // A tag that doesn't exist just means "not verified", not a server fault.
      if (error.response && error.response.status === 404) {
        return false;
      }
      // 403 (bad server key / IP), 429, 5xx etc. are real failures — surface them.
      throw new Error(`Failed to verify player token: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get capital raid seasons
   */
  async getCapitalRaidSeasons(clanTag, limit = 10) {
    if (!isValidTag(clanTag)) {
      throw new Error('Invalid clan tag format');
    }
    
    const normalizedTag = normalizeTag(clanTag);
    const encodedTag = encodeTag(normalizedTag);
    const endpoint = `/clans/${encodedTag}/capitalraidseasons?limit=${limit}`;
    const cacheKey = `capital_raids_${normalizedTag}_${limit}`;
    
    try {
      return await makeRequest(endpoint, cacheKey);
    } catch (error) {
      throw new Error(`Failed to fetch capital raid seasons: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get leagues
   */
  async getLeagues() {
    const endpoint = '/leagues';
    const cacheKey = 'leagues';
    
    try {
      // Cache leagues for longer (1 hour)
      const leagues = await makeRequest(endpoint, cacheKey);
      cache.ttl(cacheKey, 3600);
      return leagues;
    } catch (error) {
      throw new Error(`Failed to fetch leagues: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get capital leagues
   */
  async getCapitalLeagues() {
    const endpoint = '/capitalleagues';
    const cacheKey = 'capital_leagues';
    
    try {
      // Cache leagues for longer (1 hour)
      const leagues = await makeRequest(endpoint, cacheKey);
      cache.ttl(cacheKey, 3600);
      return leagues;
    } catch (error) {
      throw new Error(`Failed to fetch capital leagues: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Get war leagues
   */
  async getWarLeagues() {
    const endpoint = '/warleagues';
    const cacheKey = 'war_leagues';
    
    try {
      // Cache leagues for longer (1 hour)
      const leagues = await makeRequest(endpoint, cacheKey);
      cache.ttl(cacheKey, 3600);
      return leagues;
    } catch (error) {
      throw new Error(`Failed to fetch war leagues: ${extractErrorMessage(error)}`);
    }
  }

  /**
   * Clear cache for specific key or all cache
   */
  clearCache(key = null) {
    if (key) {
      cache.del(key);
      logger.info(`Cache cleared for key: ${key}`);
    } else {
      cache.flushAll();
      logger.info('All cache cleared');
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    return cache.getStats();
  }
}

// Export singleton instance
export default new CocApiService();
