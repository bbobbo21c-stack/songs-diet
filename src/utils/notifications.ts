import { playNotificationChime } from './audio';

export async function requestNotificationPermission(): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

export function triggerAppNotification(title: string, options?: NotificationOptions & { playSound?: boolean }) {
  if (options?.playSound !== false) {
    playNotificationChime();
  }

  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        badge: '/favicon.ico',
        icon: '/favicon.ico',
        ...options,
      });
    } catch {
      // Notification failed or blocked in iframe
    }
  }
}
