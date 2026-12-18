import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  Megaphone,
  BookOpen,
  PackageSearch,
  Briefcase,
  Calendar,
  Trophy,
  User,
  LogOut,
  Sparkles,
  Menu,
  X,
} from 'lucide-react';
import { getToken, removeToken } from '../api/authApi';
import NotificationBell from './NotificationBell';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/notices', label: 'Notices', Icon: Megaphone },
  { to: '/resources', label: 'Resources', Icon: BookOpen },
  { to: '/lost-found', label: 'Lost & Found', Icon: PackageSearch },
  { to: '/placements', label: 'Placements', Icon: Briefcase },
  { to: '/events', label: 'Events', Icon: Calendar },
  { to: '/leaderboard', label: 'Leaderboard', Icon: Trophy },
  { to: '/profile', label: 'Profile', Icon: User },
];

/**
 * Responsive navigation bar: single horizontal row on desktop (lg+)
 * and compact header + collapsible drawer on mobile (< lg).
 */
function Navbar({ karmaPoints }) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    setMobileMenuOpen(false);
    removeToken();
    navigate('/login', { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium transition ${
      isActive
        ? 'border border-electric-indigo/40 bg-electric-indigo/15 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.2)]'
        : 'border border-transparent text-slate-300 hover:bg-surface-elevated hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-obsidian/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:flex-nowrap">
        {/* Brand + Desktop Links */}
        <div className="flex items-center gap-4">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-electric-indigo/40 bg-electric-indigo/15 text-electric-indigo shadow-[0_0_16px_rgba(99,102,241,0.25)]">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-base font-bold tracking-tight text-white">
              Campus<span className="text-electric-indigo">OS</span>
            </span>
          </NavLink>

          <nav className="hidden items-center gap-0.5 lg:flex lg:gap-1">
            {NAV_ITEMS.map(({ to, label, Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={navLinkClass}>
                <Icon className="h-3.5 w-3.5" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right Controls (NotificationBell & Aura always accessible) */}
        <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
          {Boolean(getToken()) && <NotificationBell />}

          {typeof karmaPoints === 'number' && (
            <NavLink
              to="/profile"
              title="View your profile & Aura summary"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-gold-amber/40 bg-gold-amber/10 px-2.5 py-1 text-xs font-semibold text-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.22)] transition hover:bg-gold-amber/20 sm:px-3"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold-amber" />
              {karmaPoints} Aura
            </NavLink>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="hidden lg:inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border-subtle bg-surface-elevated/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-surface-elevated hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            Logout
          </button>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated/80 text-slate-200 transition hover:border-slate-600 hover:text-white lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border-subtle bg-obsidian/95 px-4 py-3 lg:hidden">
          <nav className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {NAV_ITEMS.map(({ to, label, Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface-elevated/80 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      )}
    </header>
  );
}

export default Navbar;
