export type NotificationCategory =
  | 'dailyReminders'
  | 'questProgress'
  | 'levelUps'
  | 'calorieWarnings'
  | 'shadowBosses'
  | 'penaltyAlerts';

export type DevicePermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

export function getDeviceNotificationPermission(): DevicePermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return window.Notification.permission;
}

export async function requestDeviceNotificationPermission(): Promise<DevicePermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await window.Notification.requestPermission();
    return result;
  } catch {
    return window.Notification.permission;
  }
}

export async function sendDeviceNotification(
  title: string,
  body: string,
  options?: { tag?: string; vibrate?: number[] }
): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (window.Notification.permission !== 'granted') return false;

  const notifOptions: NotificationOptions & { vibrate?: number[] } = {
    body,
    icon: '/icon.svg',
    badge: '/icon.svg',
    tag: options?.tag,
    vibrate: options?.vibrate ?? [60, 40, 60],
  };

  // Prefer ServiceWorkerRegistration.showNotification (required on Android Chrome PWA)
  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, notifOptions);
        return true;
      }
    } catch {
      // Fall through to window.Notification
    }
  }

  try {
    new window.Notification(title, notifOptions);
    return true;
  } catch {
    return false;
  }
}
