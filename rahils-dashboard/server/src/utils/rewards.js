import { toDateKey, addDays } from './dates.js';

export const POINTS = {
  taskComplete: { low: 5, medium: 10, high: 20 },
  perStudyMinute: 1,
};

const BADGE_RULES = [
  { key: 'streak_3', label: '3-Day Streak', min: 3 },
  { key: 'streak_7', label: 'Week Warrior', min: 7 },
  { key: 'streak_30', label: 'Unstoppable', min: 30 },
];

// Update the streak based on today's activity. Mutates and returns the user.
export function touchStreak(user) {
  const today = toDateKey();
  const last = user.streak?.lastActiveDate;
  if (last === today) return user;

  if (last === addDays(today, -1)) {
    user.streak.count += 1;
  } else {
    user.streak.count = 1;
  }
  user.streak.lastActiveDate = today;

  for (const rule of BADGE_RULES) {
    if (user.streak.count >= rule.min && !user.badges.some((b) => b.key === rule.key)) {
      user.badges.push({ key: rule.key, label: rule.label });
    }
  }
  return user;
}

export function awardPoints(user, amount) {
  user.points += amount;
  return user;
}
