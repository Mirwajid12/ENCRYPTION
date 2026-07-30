import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { PageHeader, Card, Modal, EmptyState, Spinner } from '../components/ui';

const empty = { title: '', period: 'daily', metric: 'hours', target: 2 };

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);

  const load = () =>
    api.get('/goals').then(({ data }) => setGoals(data.goals)).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/goals', { ...form, target: Number(form.target) });
      toast.success('Goal created');
      setOpen(false);
      setForm(empty);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create goal');
    }
  };

  const remove = async (id) => {
    await api.delete(`/goals/${id}`);
    toast.success('Goal removed');
    load();
  };

  return (
    <div>
      <PageHeader
        title="Goals"
        subtitle="Set daily and weekly targets and watch your progress."
        actions={
          <button
            onClick={() => {
              setForm(empty);
              setOpen(true);
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> New goal
          </button>
        }
      />

      {loading ? (
        <Spinner />
      ) : goals.length === 0 ? (
        <EmptyState icon={Target} title="No goals yet" hint="Create a goal to start tracking." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {goals.map((g) => (
              <motion.div
                key={g.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card>
                  <div className="mb-3 flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-white">{g.title}</h3>
                      <p className="text-xs capitalize text-slate-400">
                        {g.period} · {g.metric}
                      </p>
                    </div>
                    <button
                      onClick={() => remove(g.id)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-neon-pink"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mb-2 flex items-end justify-between">
                    <span className="text-2xl font-bold text-white">
                      {g.current}
                      <span className="text-sm text-slate-500"> / {g.target} {g.metric}</span>
                    </span>
                    <span className="text-sm font-semibold text-neon-cyan">{g.percent}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-white/5">
                    <motion.div
                      className={`h-full rounded-full ${
                        g.percent >= 100
                          ? 'bg-gradient-to-r from-neon-green to-neon-cyan'
                          : 'bg-gradient-to-r from-neon-cyan to-neon-purple'
                      }`}
                      initial={{ width: 0 }}
                      animate={{ width: `${g.percent}%` }}
                      transition={{ duration: 0.7 }}
                    />
                  </div>
                  {g.percent >= 100 && (
                    <p className="mt-2 text-xs font-medium text-neon-green">Goal achieved! 🎉</p>
                  )}
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="New goal">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Title</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Study 4 hours a day"
              required
              autoFocus
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Period</label>
              <select
                className="input"
                value={form.period}
                onChange={(e) => setForm({ ...form, period: e.target.value })}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Metric</label>
              <select
                className="input"
                value={form.metric}
                onChange={(e) => setForm({ ...form, metric: e.target.value })}
              >
                <option value="hours">Study hours</option>
                <option value="tasks">Tasks done</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Target</label>
            <input
              type="number"
              min="0.5"
              step="0.5"
              className="input"
              value={form.target}
              onChange={(e) => setForm({ ...form, target: e.target.value })}
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Create goal
          </button>
        </form>
      </Modal>
    </div>
  );
}
