import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, ListChecks, BarChart3, LogOut, Menu, Plus, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { ComposerCtx, notifyPostsChanged } from '../context/ComposerContext.jsx';
import PostModal from './PostModal.jsx';

const NAV = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/app/posts', label: 'Posts', icon: ListChecks },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [composer, setComposer] = useState(null);

  useEffect(() => setOpen(false), [pathname]);
  const title = NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))?.label || 'Dashboard';

  return (
    <ComposerCtx.Provider value={{ openComposer: (opts = {}) => setComposer(opts) }}>
      <div className="shell">
        <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Main navigation">
          <div className="logo">
            <span className="logo-mark"><Send size={18} /></span>SocialPilot
          </div>
          <nav className="side-nav">
            {NAV.map(({ to, label, icon: Icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
                <Icon size={19} />{label}
              </NavLink>
            ))}
          </nav>
          <div className="side-user">
            <span className="avatar">{user.name[0].toUpperCase()}</span>
            <div><b>{user.name}</b><small>{user.plan} plan</small></div>
            <button className="icon-btn" aria-label="Sign out" title="Sign out" onClick={() => { logout(); navigate('/'); }}>
              <LogOut size={18} />
            </button>
          </div>
        </aside>
        <div className={`scrim ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />

        <div className="main">
          <header className="topbar">
            <button className="icon-btn menu-btn" aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={22} /></button>
            <h1>{title}</h1>
            <button className="btn btn-primary" onClick={() => setComposer({})}><Plus size={18} /><span>New post</span></button>
          </header>
          <main className="content"><Outlet /></main>
        </div>

        {composer && (
          <PostModal
            {...composer}
            onClose={() => setComposer(null)}
            onSaved={() => { setComposer(null); notifyPostsChanged(); }}
          />
        )}
      </div>
    </ComposerCtx.Provider>
  );
}
