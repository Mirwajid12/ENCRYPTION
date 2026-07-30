import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Clock,
  CheckCircle2,
  Flame,
  Star,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { StatCard, Card, ProgressRing, Spinner } from '../components/ui';
import { formatHours, weekdayLabel } from '../lib/format';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/dashboard/stats'), api.get('/goals')])
      .then(([s, g]) => {
        setStats(s.data);
        setGoals(g.data.goals);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const t = stats.totals;
  const chartData = stats.charts.studyHours.map((d) => ({
    ...d,
    label: weekdayLabel(d.date),
  }));

  return (
    <div>
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-1 text-2xl font-bold text-white sm:text-3xl"
      >
        Welcome back, {user?.name?.split(' ')[0]} 👋
      </motion.h1>
      <p className="mb-6 text-sm text-slate-400">
        Here's how your preparation is going.
      </p>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Clock} label="Total Study" value={formatHours(t.totalHours)} accent="cyan" delay={0} />
        <StatCard icon={CheckCircle2} label="Tasks Done" value={t.tasksCompleted} accent="green" delay={0.05} />
        <StatCard icon={Flame} label="Day Streak" value={t.streak} accent="amber" delay={0.1} />
        <StatCard icon={Star} label={`Level ${t.level}`} value={`${t.points} pts`} accent="purple" delay={0.15} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">Weekly Study Hours</h2>
              <p className="text-xs text-slate-400">Last 7 days</p>
            </div>
            <Link to="/analytics" className="chip bg-white/5 text-slate-300 hover:text-white">
              Details <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ left: -20, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    background: '#111a2e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12,
                  }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  fill="url(#area)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold text-white">Task Completion</h2>
          <div className="flex flex-col items-center gap-4">
            <ProgressRing percent={t.completionRate} label="completed" />
            <div className="grid w-full grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-white/5 py-3">
                <div className="text-xl font-bold text-white">{t.tasksCompleted}</div>
                <div className="text-xs text-slate-400">Done</div>
              </div>
              <div className="rounded-xl bg-white/5 py-3">
                <div className="text-xl font-bold text-white">{t.totalTasks}</div>
                <div className="text-xs text-slate-400">Total</div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-white">Active Goals</h2>
            <Link to="/goals" className="text-xs text-neon-cyan hover:underline">
              Manage
            </Link>
          </div>
          {goals.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No goals yet — set one to start tracking progress.
            </p>
          ) : (
            <div className="space-y-4">
              {goals.slice(0, 4).map((g) => (
                <div key={g.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-slate-200">{g.title}</span>
                    <span className="text-slate-400">
                      {g.current}/{g.target} {g.metric} · {g.period}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-neon-cyan to-neon-purple"
                      initial={{ width: 0 }}
                      animate={{ width: `${g.percent}%` }}
                      transition={{ duration: 0.7 }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-neon-green" />
            <h2 className="font-semibold text-white">Today at a glance</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Studied today" value={formatHours(t.todayHours)} />
            <Stat label="This week" value={formatHours(t.weekHours)} />
            <Stat label="Completion" value={`${t.completionRate}%`} />
            <Stat label="Badges" value={t.badges.length} />
          </div>
          <Link to="/timer" className="btn-primary mt-4 w-full">
            Start a study session
          </Link>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-white/5 p-3">
      <div className="text-lg font-bold text-white">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </div>
  );
}
