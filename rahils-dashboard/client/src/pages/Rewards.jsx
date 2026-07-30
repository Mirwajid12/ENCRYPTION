import { motion } from 'framer-motion';
import { Star, Flame, Trophy, Zap, Award, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Spinner } from '../components/ui';

const BADGE_CATALOG = [
  { key: 'streak_3', label: '3-Day Streak', desc: 'Study 3 days in a row', icon: Flame },
  { key: 'streak_7', label: 'Week Warrior', desc: 'Keep a 7-day streak', icon: Zap },
  { key: 'streak_30', label: 'Unstoppable', desc: 'Reach a 30-day streak', icon: Trophy },
];

// Mirrors the server's triangular level curve: cumulative points for level L = 50 * L * (L-1).
const pointsForLevel = (level) => 50 * level * (level - 1);

export default function Rewards() {
  const { user } = useAuth();

  if (!user) return <Spinner />;

  const level = user.level ?? 1;
  const points = user.points ?? 0;
  const floor = pointsForLevel(level);
  const ceil = pointsForLevel(level + 1);
  const pct = Math.min(100, Math.round(((points - floor) / (ceil - floor)) * 100));
  const earned = new Set((user.badges || []).map((b) => b.key));

  return (
    <div>
      <PageHeader title="Rewards" subtitle="Earn points, level up, and collect badges for consistency." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-4">
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-purple text-3xl font-extrabold text-base-900 shadow-glow">
              {level}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-neon-purple" />
                <span className="text-lg font-bold text-white">Level {level}</span>
              </div>
              <p className="text-sm text-slate-400">{points} total points</p>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/5">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-purple"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {ceil - points} pts to level {level + 1}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 text-center">
            <Metric icon={Flame} label="Streak" value={`${user.streak?.count || 0}d`} />
            <Metric icon={Award} label="Badges" value={earned.size} />
            <Metric icon={Star} label="Points" value={points} />
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 font-semibold text-white">How to earn points</h2>
          <ul className="space-y-2 text-sm text-slate-400">
            <li className="flex justify-between">
              <span>Complete a low task</span>
              <span className="text-neon-cyan">+5</span>
            </li>
            <li className="flex justify-between">
              <span>Complete a medium task</span>
              <span className="text-neon-cyan">+10</span>
            </li>
            <li className="flex justify-between">
              <span>Complete a high task</span>
              <span className="text-neon-cyan">+20</span>
            </li>
            <li className="flex justify-between">
              <span>Study time</span>
              <span className="text-neon-cyan">+1 / min</span>
            </li>
          </ul>
        </Card>
      </div>

      <h2 className="mb-4 mt-8 font-semibold text-white">Badges</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BADGE_CATALOG.map((b, i) => {
          const has = earned.has(b.key);
          return (
            <motion.div
              key={b.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className={has ? 'border-neon-amber/30' : 'opacity-60'}>
                <div className="flex items-center gap-3">
                  <div
                    className={`grid h-12 w-12 place-items-center rounded-xl ${
                      has ? 'bg-neon-amber/15 text-neon-amber' : 'bg-white/5 text-slate-500'
                    }`}
                  >
                    {has ? <b.icon className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className={`font-semibold ${has ? 'text-white' : 'text-slate-400'}`}>
                      {b.label}
                    </p>
                    <p className="text-xs text-slate-500">{b.desc}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-white/5 p-3">
      <Icon className="mx-auto mb-1 h-5 w-5 text-neon-amber" />
      <div className="text-lg font-bold text-white">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </div>
  );
}
