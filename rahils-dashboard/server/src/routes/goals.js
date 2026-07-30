import { Router } from 'express';
import Goal from '../models/Goal.js';
import StudySession from '../models/StudySession.js';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';
import { toDateKey, startOfWeekKey } from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

async function computeProgress(userId, goal) {
  const today = toDateKey();
  const from = goal.period === 'weekly' ? startOfWeekKey(today) : today;

  if (goal.metric === 'hours') {
    const sessions = await StudySession.find({ user: userId, date: { $gte: from } });
    const hours = sessions.reduce((s, x) => s + x.durationSeconds, 0) / 3600;
    return Math.round(hours * 100) / 100;
  }
  return Task.countDocuments({
    user: userId,
    completed: true,
    dueDate: { $gte: from },
  });
}

router.get('/', async (req, res) => {
  const goals = await Goal.find({ user: req.user.id }).sort({ createdAt: -1 });
  const withProgress = await Promise.all(
    goals.map(async (g) => {
      const current = await computeProgress(req.user.id, g);
      const pct = Math.min(100, Math.round((current / g.target) * 100));
      return { ...g.toJSON(), current, percent: pct };
    })
  );
  res.json({ goals: withProgress });
});

router.post('/', async (req, res) => {
  const { title, period, metric, target } = req.body || {};
  if (!title || !target) return res.status(400).json({ error: 'title and target are required' });
  const goal = await Goal.create({
    user: req.user.id,
    title,
    period: period === 'weekly' ? 'weekly' : 'daily',
    metric: metric === 'tasks' ? 'tasks' : 'hours',
    target: Number(target),
  });
  res.status(201).json({ goal });
});

router.delete('/:id', async (req, res) => {
  const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!goal) return res.status(404).json({ error: 'Goal not found' });
  res.json({ ok: true });
});

export default router;
