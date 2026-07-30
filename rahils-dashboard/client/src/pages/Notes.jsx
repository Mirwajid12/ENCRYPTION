import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, FileText, Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { PageHeader, Card, Modal, EmptyState, Spinner } from '../components/ui';

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ title: '', subject: '', file: null });
  const [viewer, setViewer] = useState(null); // { url, title }

  const load = () =>
    api.get('/notes').then(({ data }) => setNotes(data.notes)).finally(() => setLoading(false));

  useEffect(() => {
    load();
    return () => {
      if (viewer?.url) URL.revokeObjectURL(viewer.url);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.file) return toast.error('Choose a PDF first');
    const body = new FormData();
    body.append('file', form.file);
    body.append('title', form.title);
    body.append('subject', form.subject || 'General');
    setUploading(true);
    try {
      await api.post('/notes', body, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('PDF uploaded');
      setOpen(false);
      setForm({ title: '', subject: '', file: null });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const view = async (note) => {
    try {
      const res = await api.get(`/notes/${note.id}/file`, { responseType: 'blob' });
      const url = URL.createObjectURL(res.data);
      setViewer({ url, title: note.title });
    } catch {
      toast.error('Could not open PDF');
    }
  };

  const closeViewer = () => {
    if (viewer?.url) URL.revokeObjectURL(viewer.url);
    setViewer(null);
  };

  const remove = async (id) => {
    await api.delete(`/notes/${id}`);
    toast.success('Deleted');
    load();
  };

  const grouped = notes.reduce((acc, n) => {
    (acc[n.subject] = acc[n.subject] || []).push(n);
    return acc;
  }, {});

  return (
    <div>
      <PageHeader
        title="Notes & PDFs"
        subtitle="Upload study material, organize by subject, and read it in-app."
        actions={
          <button
            onClick={() => setOpen(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> Upload PDF
          </button>
        }
      />

      {loading ? (
        <Spinner />
      ) : notes.length === 0 ? (
        <EmptyState icon={FileText} title="No notes yet" hint="Upload your first PDF to get started." />
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([subject, items]) => (
            <div key={subject}>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
                {subject} <span className="text-slate-600">({items.length})</span>
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((n) => (
                  <Card key={n.id} className="flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-neon-pink/15 text-neon-pink">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-slate-100">{n.title}</p>
                        <p className="text-xs text-slate-500">{formatSize(n.size)}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => view(n)} className="btn-ghost flex-1 py-1.5 text-xs">
                        <Eye className="h-4 w-4" /> View
                      </button>
                      <button
                        onClick={() => remove(n.id)}
                        className="btn-ghost px-3 py-1.5 text-slate-400 hover:text-neon-pink"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Upload PDF">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Title</label>
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Thermodynamics Summary"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Subject</label>
            <input
              className="input"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="e.g. Physics"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">PDF file</label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => setForm({ ...form, file: e.target.files[0] })}
              className="block w-full text-sm text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-neon-cyan/15 file:px-3 file:py-2 file:text-neon-cyan"
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={uploading}>
            {uploading ? 'Uploading…' : 'Upload'}
          </button>
        </form>
      </Modal>

      <AnimatePresence>
        {viewer && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col bg-black/80 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold text-white">{viewer.title}</h3>
              <button onClick={closeViewer} className="btn-ghost">
                <X className="h-4 w-4" /> Close
              </button>
            </div>
            <iframe title={viewer.title} src={viewer.url} className="flex-1 rounded-xl bg-white" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
