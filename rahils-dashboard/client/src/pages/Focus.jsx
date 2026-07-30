import { useEffect, useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, SkipForward, RotateCcw, Coffee, Brain } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { formatClock } from '../lib/format';

const WORK = 25 * 60;
const BREAK = 5 * 60;

export default function Focus() {
  const { setUser } = useAuth();
  const [phase, setPhase] = useState('work');
  const [remaining, setRemaining] = useState(WORK);
  const [running, setRunning] = useState(false);
  const [cycles, setCycles] = useState(0);
  const intervalRef = useRef(null);

  const total = phase === 'work' ? WORK : BREAK;

  const completePhase = useCallback(async () => {
    setRunning(false);
    if (phase === 'work') {
      setCycles((c) => c + 1);
      try {
        const { data } = await api.post('/sessions', { durationSeconds: WORK, type: 'pomodoro' });
        if (data.user) setUser(data.user);
        toast.success(`Pomodoro complete! +${data.pointsAwarded} pts · Take a break ☕`);
      } catch {
        toast.success('Pomodoro complete! Take a break ☕');
      }
      setPhase('break');
      setRemaining(BREAK);
    } else {
      toast('Break over — back to focus 🧠', { icon: '🧠' });
      setPhase('work');
      setRemaining(WORK);
    }
  }, [phase, setUser]);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(intervalRef.current);
          completePhase();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, completePhase]);

  const skip = () => {
    clearInterval(intervalRef.current);
    completePhase();
  };

  const resetPhase = () => {
    setRunning(false);
    setRemaining(total);
  };

  const progress = ((total - remaining) / total) * 100;
  const isWork = phase === 'work';

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`w-full max-w-lg rounded-3xl border p-10 text-center transition-colors ${
          isWork
            ? 'border-neon-cyan/20 bg-base-800/60 shadow-glow'
            : 'border-neon-green/20 bg-base-800/60'
        }`}
      >
        <div
          className={`chip mx-auto mb-8 ${
            isWork ? 'bg-neon-cyan/15 text-neon-cyan' : 'bg-neon-green/15 text-neon-green'
          }`}
        >
          {isWork ? <Brain className="h-4 w-4" /> : <Coffee className="h-4 w-4" />}
          {isWork ? 'Focus' : 'Break'} · Pomodoro
        </div>

        <div className="relative mx-auto grid h-64 w-64 place-items-center">
          <svg className="absolute -rotate-90" width={256} height={256}>
            <circle cx={128} cy={128} r={116} stroke="rgba(255,255,255,0.06)" strokeWidth={12} fill="none" />
            <motion.circle
              cx={128}
              cy={128}
              r={116}
              stroke={isWork ? '#22d3ee' : '#4ade80'}
              strokeWidth={12}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={2 * Math.PI * 116}
              animate={{ strokeDashoffset: (2 * Math.PI * 116) * (1 - progress / 100) }}
              transition={{ ease: 'linear' }}
            />
          </svg>
          <div>
            <div className="font-mono text-6xl font-bold text-white">{formatClock(remaining)}</div>
            <div className="mt-2 text-sm text-slate-400">
              {cycles} pomodoro{cycles === 1 ? '' : 's'} today
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center gap-3">
          {!running ? (
            <button onClick={() => setRunning(true)} className="btn-primary px-8 py-3">
              <Play className="h-5 w-5" /> Start
            </button>
          ) : (
            <button onClick={() => setRunning(false)} className="btn-ghost px-8 py-3">
              <Pause className="h-5 w-5" /> Pause
            </button>
          )}
          <button onClick={resetPhase} className="btn-ghost px-4 py-3">
            <RotateCcw className="h-5 w-5" />
          </button>
          <button onClick={skip} className="btn-ghost px-4 py-3" title="Skip phase">
            <SkipForward className="h-5 w-5" />
          </button>
        </div>
      </motion.div>

      <p className="mt-6 max-w-md text-center text-sm text-slate-500">
        25 minutes of deep focus, then a 5-minute break. Minimal distractions — just you and the
        work.
      </p>
    </div>
  );
}
