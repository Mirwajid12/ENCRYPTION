import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Flame, Star, LogOut, Timer as TimerIcon } from 'lucide-react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import { useTimer } from '../context/TimerContext';
import { formatClock } from '../lib/format';
import useReminders from '../hooks/useReminders';

export default function Layout() {
  const { user, logout } = useAuth();
  const { seconds, running } = useTimer();
  const [mobileOpen, setMobileOpen] = useState(false);
  useReminders();

  return (
    <div className="min-h-screen lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/5 bg-base-800/40 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              className="h-full w-64 border-r border-white/5 bg-base-800"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/5 bg-base-900/80 px-4 py-3 backdrop-blur-md sm:px-6">
          <button
            className="rounded-lg p-2 text-slate-300 hover:bg-white/5 lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3">
            {(running || seconds > 0) && (
              <span className="chip bg-neon-cyan/10 text-neon-cyan">
                <TimerIcon className={`h-3.5 w-3.5 ${running ? 'animate-pulse-glow' : ''}`} />
                {formatClock(seconds)}
              </span>
            )}
            <span className="chip bg-neon-amber/10 text-neon-amber">
              <Flame className="h-3.5 w-3.5" />
              {user?.streak?.count || 0}
            </span>
            <span className="chip bg-neon-purple/10 text-neon-purple">
              <Star className="h-3.5 w-3.5" />
              Lv {user?.level ?? 1} · {user?.points ?? 0}
            </span>
            <div className="flex items-center gap-2 pl-1">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-neon-cyan to-neon-purple text-sm font-bold text-base-900">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <button
                onClick={logout}
                title="Log out"
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
