import { Router } from 'express';
import StudySession from '../models/StudySession.js';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';
import { toDateKey, lastNDays, startOfWeekKey } from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

router.get('/stats', async (req, res) => {
  const userId = req.user.id;
  const today = toDateKey();
  const days = lastNDays(7);
  const weekStart = startOfWeekKey(today);

  const [allSessions, completedTasks, totalTasks, weekSessions] = await Promise.all([
    StudySession.find({ user: userId }),
    Task.countDocuments({ user: userId, completed: true }),
    Task.countDocuments({ user: userId }),
    StudySession.find({ user: userId, date: { $gte: weekStart } }),
  ]);

  const totalSeconds = allSessions.reduce((s, x) => s + x.durationSeconds, 0);
  const todaySeconds = allSessions
    .filter((x) => x.date === today)
    .reduce((s, x) => s + x.durationSeconds, 0);
  const weekSeconds = weekSessions.reduce((s, x) => s + x.durationSeconds, 0);

  // Per-day study hours for the line chart.
  const hoursByDay = Object.fromEntries(days.map((d) => [d, 0]));
  allSessions.forEach((s) => {
    if (hoursByDay[s.date] != null) hoursByDay[s.date] += s.durationSeconds;
  });

  // Per-day completed tasks for the bar chart.
  const completedByDay = Object.fromEntries(days.map((d) => [d, 0]));
  const recentCompleted = await Task.find({
    user: userId,
    completed: true,
    completedAt: { $ne: null },
  });
  recentCompleted.forEach((t) => {
    const key = toDateKey(t.completedAt);
    if (completedByDay[key] != null) completedByDay[key] += 1;
  });

  res.json({
    totals: {
      totalHours: Math.round((totalSeconds / 3600) * 100) / 100,
      todayHours: Math.round((todaySeconds / 3600) * 100) / 100,
      weekHours: Math.round((weekSeconds / 3600) * 100) / 100,
      tasksCompleted: completedTasks,
      totalTasks,
      completionRate: totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0,
      points: req.user.points,
      level: req.user.level,
      streak: req.user.streak?.count || 0,
      badges: req.user.badges,
    },
    charts: {
      studyHours: days.map((d) => ({
        date: d,
        hours: Math.round((hoursByDay[d] / 3600) * 100) / 100,
      })),
      tasksCompleted: days.map((d) => ({ date: d, count: completedByDay[d] })),
    },
  });
});

export default router;
