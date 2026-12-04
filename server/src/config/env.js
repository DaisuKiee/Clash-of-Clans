import dotenv from 'dotenv';

dotenv.config();

const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/coc-clan-network',
  
  // Clash of Clans API
  cocApiToken: process.env.COC_API_TOKEN,
  // Base URL for the CoC API. Defaults to Supercell's direct endpoint.
  // Set COC_API_PROXY=true (or override COC_API_BASE_URL) to route through the
  // RoyaleAPI Supercell proxy, which lets you run on a dynamic-IP host: you
  // whitelist RoyaleAPI's fixed IP on your token once, instead of your server's
  // ever-changing IP. See https://docs.royaleapi.com for setup.
  cocApiBaseUrl:
    process.env.COC_API_BASE_URL ||
    (String(process.env.COC_API_PROXY).toLowerCase() === 'true'
      ? 'https://cocproxy.royaleapi.dev/v1'
      : 'https://api.clashofclans.com/v1'),
  
  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // CORS: comma-separated list of allowed origins. Empty => allow all (dev only).
  corsOrigins: (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  
  // Rate Limiting
  rateLimitWindowMs: parseInt(process.env.API_RATE_LIMIT_WINDOW_MS) || 60000,
  rateLimitMaxRequests: parseInt(process.env.API_RATE_LIMIT_MAX_REQUESTS) || 100,
  
  // Data Synchronization
  syncIntervalMinutes: parseInt(process.env.SYNC_INTERVAL_MINUTES) || 30,
  syncWarIntervalMinutes: parseInt(process.env.SYNC_WAR_INTERVAL_MINUTES) || 5,
  
  // Cache Configuration
  cacheTTL: 300, // 5 minutes in seconds
  cacheCheckPeriod: 600, // 10 minutes in seconds

  // Web Push (VAPID) — for giveaway winner notifications. Generate a keypair with
  // `node --input-type=module -e "import {generateVAPIDKeys} from 'web-push'; console.log(generateVAPIDKeys())"`.
  // If unset, push simply stays disabled (entries/draws still work, just no notifications).
  vapidPublicKey: process.env.VAPID_PUBLIC_KEY || '',
  vapidPrivateKey: process.env.VAPID_PRIVATE_KEY || '',
  vapidSubject: process.env.VAPID_SUBJECT || 'mailto:admin@alwaysfilipino.example',
};

// Validate environment variables.
// In production, missing security-critical vars are a hard failure (fail fast).
const validateConfig = () => {
  const isProd = config.nodeEnv === 'production';

  // Security-critical: never run in production with a default/forgeable secret.
  const critical = [];
  if (isProd) {
    if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'your-secret-key-change-in-production') {
      critical.push('JWT_SECRET (must be set to a long random value in production)');
    }
    if (!process.env.MONGODB_URI) {
      critical.push('MONGODB_URI');
    }
  }

  if (critical.length > 0) {
    console.error(`FATAL: Missing/insecure required environment variables:\n  - ${critical.join('\n  - ')}`);
    process.exit(1);
  }

  // Non-fatal: features degrade gracefully without these.
  const optional = ['COC_API_TOKEN'];
  const missing = optional.filter((varName) => !process.env[varName]);
  if (missing.length > 0) {
    console.warn(`Warning: Missing environment variables: ${missing.join(', ')}`);
    console.warn('Some features (live Clash of Clans data) may not work correctly.');
  }

  // Make the active CoC route obvious — the proxy requires whitelisting a
  // different IP on your token than the direct endpoint, so mismatches here
  // are a common cause of 403s.
  const viaProxy = !/api\.clashofclans\.com/.test(config.cocApiBaseUrl);
  console.log(
    `Clash of Clans API: ${config.cocApiBaseUrl} ${viaProxy ? '(via proxy — whitelist the proxy IP on your token)' : '(direct — whitelist THIS server\'s IP on your token)'}`
  );
};

validateConfig();

export default config;
