import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Save, History } from 'lucide-react';
import api from '../api';
import { useTimer } from '../context/TimerContext';
import { PageHeader, Card, EmptyState } from '../components/ui';
import { formatClock, formatHours } from '../lib/format';

export default function Timer() {
  const { seconds, running, start, pause, reset, save } = useTimer();
  const [sessions, setSessions] = useState([]);

  const load = () => api.get('/sessions').then(({ data }) => setSessions(data.sessions));

  useEffect(() => {
    load();
  }, []);

  const handleSave = async () => {
    const saved = await save('timer');
    if (saved) load();
  };

  const todayTotal = sessions
    .filter((s) => s.date === new Date().toISOString().slice(0, 10))
    .reduce((acc, s) => acc + s.durationSeconds, 0);

  return (
    <div>
      <PageHeader title="Study Timer" subtitle="Track focused study time and build your history." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col items-center justify-center py-12">
          <motion.div
            key={running ? 'run' : 'stop'}
            className={`relative grid h-56 w-56 place-items-center rounded-full border-4 ${
              running ? 'border-neon-cyan/50 shadow-glow' : 'border-white/10'
            }`}
          >
            {running && (
              <motion.span
                className="absolute inset-0 rounded-full border-4 border-neon-cyan/30"
                animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
            <span className="font-mono text-5xl font-bold tracking-tight text-white">
              {formatClock(seconds)}
            </span>
          </motion.div>

          <div className="mt-8 flex items-center gap-3">
            {!running ? (
              <button onClick={start} className="btn-primary px-6 py-3">
                <Play className="h-5 w-5" /> {seconds > 0 ? 'Resume' : 'Start'}
              </button>
            ) : (
              <button onClick={pause} className="btn-ghost px-6 py-3">
                <Pause className="h-5 w-5" /> Pause
              </button>
            )}
            <button onClick={handleSave} className="btn-ghost px-4 py-3" disabled={seconds < 1}>
              <Save className="h-5 w-5" /> Save
            </button>
            <button onClick={reset} className="btn-ghost px-4 py-3" disabled={seconds < 1}>
              <RotateCcw className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            Studied today: <span className="text-neon-cyan">{formatHours(todayTotal / 3600)}</span>
          </p>
        </Card>

        <Card>
          <div className="mb-4 flex items-center gap-2">
            <History className="h-5 w-5 text-neon-purple" />
            <h2 className="font-semibold text-white">Session history</h2>
          </div>
          {sessions.length === 0 ? (
            <EmptyState title="No sessions yet" hint="Start the timer and save your first session." />
          ) : (
            <div className="max-h-[26rem] space-y-2 overflow-auto pr-1">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3"
                >
                  <div>
                    <div className="font-medium text-slate-100">{formatClock(s.durationSeconds)}</div>
                    <div className="text-xs text-slate-500">{s.date}</div>
                  </div>
                  <span
                    className={`chip ${
                      s.type === 'pomodoro'
                        ? 'bg-neon-pink/15 text-neon-pink'
                        : 'bg-neon-cyan/15 text-neon-cyan'
                    }`}
                  >
                    {s.type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
