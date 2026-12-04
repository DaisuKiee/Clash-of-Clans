/**
 * Web Push service (VAPID).
 * Sends browser push notifications — used to tell giveaway entrants the result.
 * Degrades gracefully: if VAPID keys aren't configured, push is simply disabled
 * and every call is a safe no-op (entries and draws still work).
 */
import { setVapidDetails, sendNotification } from 'web-push';
import config from '../config/env.js';
import logger from '../utils/logger.js';

let enabled = false;

if (config.vapidPublicKey && config.vapidPrivateKey) {
  try {
    setVapidDetails(config.vapidSubject, config.vapidPublicKey, config.vapidPrivateKey);
    enabled = true;
    logger.info('Web Push enabled (VAPID configured).');
  } catch (err) {
    logger.warn(`Web Push disabled — invalid VAPID config: ${err.message}`);
  }
} else {
  logger.warn('Web Push disabled: set VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to enable giveaway notifications.');
}

export const isPushEnabled = () => enabled;
export const getPublicKey = () => config.vapidPublicKey || null;

/**
 * Send one push. Returns true on success. A 404/410 means the subscription is
 * dead (browser/permission revoked) — callers may treat that as "drop it".
 */
export const sendPush = async (subscription, payload) => {
  if (!enabled || !subscription) return false;
  try {
    await sendNotification(subscription, JSON.stringify(payload));
    return true;
  } catch (err) {
    const code = err.statusCode || err.status;
    if (code === 404 || code === 410) {
      logger.debug('Push subscription expired/gone.');
    } else {
      logger.warn(`Push send failed (${code || 'error'}): ${err.message}`);
    }
    return false;
  }
};

export default { isPushEnabled, getPublicKey, sendPush };
