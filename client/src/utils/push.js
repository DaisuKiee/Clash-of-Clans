/**
 * Web Push helpers for giveaway notifications.
 * All of this degrades gracefully: if the browser can't do push, if the server
 * has no VAPID key, or if the user denies permission, we return null and the
 * caller just enters the giveaway without notifications.
 */
import apiService from '../services/api';

const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) output[i] = raw.charCodeAt(i);
  return output;
};

export const pushSupported = () =>
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window;

/**
 * Register the service worker, ask permission, and subscribe to push.
 * Returns the subscription JSON to send to the server, or null if unavailable.
 */
export const subscribeToPush = async () => {
  if (!pushSupported()) return null;

  // Does the server have push configured?
  let key;
  try {
    const res = await apiService.getVapidKey();
    const data = res?.data?.data;
    if (!data?.enabled || !data?.key) return null;
    key = data.key;
  } catch {
    return null;
  }

  try {
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;

    // Reuse an existing subscription if present, else create one.
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
      });
    }
    return sub.toJSON();
  } catch {
    return null;
  }
};
