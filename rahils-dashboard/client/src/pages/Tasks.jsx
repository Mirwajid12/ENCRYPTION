import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Pencil, Check, RotateCcw, CheckSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Card, Modal, EmptyState, Spinner } from '../components/ui';
import { todayKey } from '../lib/format';

const PRIORITY = {
  high: { label: 'High', className: 'bg-neon-pink/15 text-neon-pink' },
  medium: { label: 'Medium', className: 'bg-neon-amber/15 text-neon-amber' },
  low: { label: 'Low', className: 'bg-neon-cyan/15 text-neon-cyan' },
};

const empty = { title: '', description: '', priority: 'medium', dueDate: todayKey() };

export default function Tasks() {
  const { setUser } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const load = () =>
    api.get('/tasks').then(({ data }) => setTasks(data.tasks)).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate || todayKey(),
    });
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.patch(`/tasks/${editing.id}`, form);
        toast.success('Task updated');
      } else {
        await api.post('/tasks', form);
        toast.success('Task added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save task');
    }
  };

  const toggle = async (task) => {
    try {
      const { data } = await api.patch(`/tasks/${task.id}`, { completed: !task.completed });
      if (data.user) setUser(data.user);
      if (data.pointsAwarded) toast.success(`Completed! +${data.pointsAwarded} pts`);
      load();
    } catch {
      toast.error('Could not update task');
    }
  };

  const remove = async (task) => {
    await api.delete(`/tasks/${task.id}`);
    toast.success('Task deleted');
    load();
  };

  const carryForward = async () => {
    const { data } = await api.post('/tasks/carry-forward');
    toast.success(data.carried ? `Carried forward ${data.carried} task(s)` : 'Nothing to carry');
    load();
  };

  const filtered = tasks.filter((t) =>
    filter === 'all' ? true : filter === 'active' ? !t.completed : t.completed
  );

  return (
    <div>
      <PageHeader
        title="Tasks"
        subtitle="Plan your day, prioritize, and carry forward what's left."
        actions={
          <div className="flex gap-2">
            <button onClick={carryForward} className="btn-ghost">
              <RotateCcw className="h-4 w-4" /> Carry forward
            </button>
            <button onClick={openCreate} className="btn-primary">
              <Plus className="h-4 w-4" /> New task
            </button>
          </div>
        }
      />

      <div className="mb-4 flex gap-2">
        {['all', 'active', 'completed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`chip capitalize ${
              filter === f ? 'bg-neon-cyan/15 text-neon-cyan' : 'bg-white/5 text-slate-400'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState icon={CheckSquare} title="No tasks here" hint="Add your first task to get going." />
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filtered.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Card className="flex items-center gap-3 py-4">
                  <button
                    onClick={() => toggle(task)}
                    className={`grid h-6 w-6 shrink-0 place-items-center rounded-md border transition-colors ${
                      task.completed
                        ? 'border-neon-green bg-neon-green/20 text-neon-green'
                        : 'border-white/20 text-transparent hover:border-neon-cyan'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p
                        className={`truncate font-medium ${
                          task.completed ? 'text-slate-500 line-through' : 'text-slate-100'
                        }`}
                      >
                        {task.title}
                      </p>
                      {task.carriedForward && !task.completed && (
                        <span className="chip bg-white/5 text-slate-400">carried</span>
                      )}
                    </div>
                    {task.description && (
                      <p className="truncate text-sm text-slate-500">{task.description}</p>
                    )}
                  </div>

                  <span className={`chip ${PRIORITY[task.priority].className}`}>
                    {PRIORITY[task.priority].label}
                  </span>
                  {task.dueDate && (
                    <span className="hidden text-xs text-slate-500 sm:block">{task.dueDate}</span>
                  )}

                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(task)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => remove(task)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-neon-pink"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit task' : 'New task'}>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Title</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Revise Organic Chemistry — Ch. 4"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Description</label>
            <textarea
              className="input min-h-[80px] resize-none"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Optional notes"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Priority</label>
              <select
                className="input"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Due date</label>
              <input
                type="date"
                className="input"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full">
            {editing ? 'Save changes' : 'Add task'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
