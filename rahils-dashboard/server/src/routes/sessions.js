import { Router } from 'express';
import StudySession from '../models/StudySession.js';
import { requireAuth } from '../middleware/auth.js';
import { touchStreak, awardPoints, POINTS } from '../utils/rewards.js';
import { toDateKey } from '../utils/dates.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const sessions = await StudySession.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .limit(Number(req.query.limit) || 50);
  res.json({ sessions });
});

// Record a completed study session (client stops the timer and posts the duration).
router.post('/', async (req, res) => {
  const { durationSeconds, type } = req.body || {};
  const secs = Number(durationSeconds);
  if (!Number.isFinite(secs) || secs <= 0) {
    return res.status(400).json({ error: 'durationSeconds must be a positive number' });
  }
  const session = await StudySession.create({
    user: req.user.id,
    durationSeconds: Math.round(secs),
    type: type === 'pomodoro' ? 'pomodoro' : 'timer',
    date: toDateKey(),
  });

  const pointsAwarded = Math.max(1, Math.round((secs / 60) * POINTS.perStudyMinute));
  awardPoints(req.user, pointsAwarded);
  touchStreak(req.user);
  await req.user.save();

  res.status(201).json({ session, pointsAwarded, user: req.user });
});

export default router;
