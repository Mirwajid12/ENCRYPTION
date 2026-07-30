import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  Timer as TimerIcon,
  Target,
  FileText,
  BarChart3,
  Trophy,
  Zap,
} from 'lucide-react';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/timer', label: 'Study Timer', icon: TimerIcon },
  { to: '/focus', label: 'Focus Mode', icon: Zap },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/notes', label: 'Notes / PDFs', icon: FileText },
  { to: '/rewards', label: 'Rewards', icon: Trophy },
];

export default function Sidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col p-4">
      <div className="mb-8 flex items-center gap-2 px-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple text-base-900">
          <Zap className="h-5 w-5" />
        </div>
        <span className="text-lg font-extrabold tracking-tight text-white">
          Study<span className="neon-text">Flow</span>
        </span>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="active-nav"
                    className="absolute inset-0 rounded-xl border border-neon-cyan/30 bg-neon-cyan/10 shadow-glow"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <link.icon className="relative z-10 h-5 w-5" />
                <span className="relative z-10">{link.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <p className="px-3 pt-4 text-xs text-slate-600">Stay consistent. Level up. 🚀</p>
    </div>
  );
}
