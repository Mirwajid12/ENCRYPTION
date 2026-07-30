import { useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../api';
import { todayKey } from '../lib/format';

// Checks for tasks due today and surfaces reminders via toast + the browser
// Notification API. Runs on mount and then every 15 minutes.
export default function useReminders() {
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }

    let cancelled = false;

    async function check() {
      try {
        const { data } = await api.get('/tasks', {
          params: { date: todayKey(), completed: false },
        });
        const pending = data.tasks || [];
        if (cancelled || pending.length === 0) return;

        const message = `You have ${pending.length} task${
          pending.length > 1 ? 's' : ''
        } due today.`;
        toast(message, { icon: '🔔' });

        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('StudyFlow reminder', { body: message });
        }
      } catch {
        /* silent — reminders are best-effort */
      }
    }

    check();
    const id = setInterval(check, 15 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);
}
