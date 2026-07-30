import { Router } from 'express';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';
import { touchStreak, awardPoints, POINTS } from '../utils/rewards.js';
import { toDateKey } from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

// Carry forward: any incomplete task with a dueDate before today gets bumped to today.
router.post('/carry-forward', async (req, res) => {
  const today = toDateKey();
  const result = await Task.updateMany(
    { user: req.user.id, completed: false, dueDate: { $ne: null, $lt: today } },
    { $set: { dueDate: today, carriedForward: true } }
  );
  res.json({ carried: result.modifiedCount });
});

router.get('/', async (req, res) => {
  const filter = { user: req.user.id };
  if (req.query.date) filter.dueDate = req.query.date;
  if (req.query.completed != null) filter.completed = req.query.completed === 'true';
  const tasks = await Task.find(filter).sort({ completed: 1, createdAt: -1 });
  res.json({ tasks });
});

router.post('/', async (req, res) => {
  const { title, description, priority, dueDate } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title is required' });
  const task = await Task.create({
    user: req.user.id,
    title,
    description: description || '',
    priority: priority || 'medium',
    dueDate: dueDate || toDateKey(),
  });
  res.status(201).json({ task });
});

router.patch('/:id', async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const { title, description, priority, dueDate, completed } = req.body || {};
  if (title != null) task.title = title;
  if (description != null) task.description = description;
  if (priority != null) task.priority = priority;
  if (dueDate != null) task.dueDate = dueDate;

  let pointsAwarded = 0;
  if (completed != null && completed !== task.completed) {
    task.completed = completed;
    if (completed) {
      task.completedAt = new Date();
      pointsAwarded = POINTS.taskComplete[task.priority] ?? POINTS.taskComplete.medium;
      awardPoints(req.user, pointsAwarded);
      touchStreak(req.user);
      await req.user.save();
    } else {
      task.completedAt = null;
    }
  }

  await task.save();
  res.json({ task, pointsAwarded, user: req.user });
});

router.delete('/:id', async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json({ ok: true });
});

export default router;
