import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Clock, CheckCircle2, Percent } from 'lucide-react';
import api from '../api';
import { PageHeader, Card, ProgressRing, Spinner, StatCard } from '../components/ui';
import { weekdayLabel, formatHours } from '../lib/format';

const tooltipStyle = {
  contentStyle: {
    background: '#111a2e',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12,
  },
  labelStyle: { color: '#94a3b8' },
};

export default function Analytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats').then(({ data }) => setStats(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const t = stats.totals;
  const hoursData = stats.charts.studyHours.map((d) => ({ ...d, label: weekdayLabel(d.date) }));
  const tasksData = stats.charts.tasksCompleted.map((d) => ({ ...d, label: weekdayLabel(d.date) }));

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Visualize your study trends and consistency." />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Clock} label="Total Hours" value={formatHours(t.totalHours)} accent="cyan" />
        <StatCard icon={Clock} label="This Week" value={formatHours(t.weekHours)} accent="purple" />
        <StatCard icon={CheckCircle2} label="Tasks Done" value={t.tasksCompleted} accent="green" />
        <StatCard icon={Percent} label="Completion" value={`${t.completionRate}%`} accent="amber" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-4 font-semibold text-white">Study Hours per Day</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={hoursData} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip {...tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="hours"
                  stroke="#22d3ee"
                  strokeWidth={3}
                  dot={{ fill: '#22d3ee', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col items-center justify-center">
          <h2 className="mb-4 self-start font-semibold text-white">Overall Progress</h2>
          <ProgressRing percent={t.completionRate} size={160} stroke={14} label="of tasks" />
          <p className="mt-4 text-center text-sm text-slate-400">
            {t.tasksCompleted} of {t.totalTasks} tasks completed
          </p>
        </Card>

        <Card className="lg:col-span-3">
          <h2 className="mb-4 font-semibold text-white">Tasks Completed per Day</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tasksData} margin={{ left: -20, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip {...tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                <Bar dataKey="count" fill="url(#bar)" radius={[6, 6, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
