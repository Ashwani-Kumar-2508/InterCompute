import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { IconClose, IconMenu, IconMoon, IconSun, InterComputeMark } from './Icons';

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      className="inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 rounded-lg border text-sm font-medium transition-colors"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--text-primary)',
      }}
    >
      {theme === 'light' ? <IconMoon size={16} /> : <IconSun size={16} />}
      {!compact && <span>{theme === 'light' ? 'Dark' : 'Light'}</span>}
    </button>
  );
}

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/about', label: 'About' },
    { to: '/network', label: 'Explore Network' },
  ];

  const dashboardPath = user?.role === 'provider' ? '/provider/dashboard' : '/customer/dashboard';

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-bold text-lg tracking-tight"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
        >
          <span style={{ color: 'var(--brand-primary)' }}>
            <InterComputeMark size={28} />
          </span>
          <span>InterCompute</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors min-h-[44px] inline-flex items-center ${
                  isActive ? 'font-semibold' : ''
                }`
              }
              style={({ isActive }) => ({
                backgroundColor: isActive ? 'var(--bg-subtle)' : 'transparent',
                color: isActive ? 'var(--brand-link)' : 'var(--text-secondary)',
              })}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <ThemeToggle compact />
          {user ? (
            <>
              <Link to={dashboardPath} className="ic-btn-primary whitespace-nowrap">
                Open Dashboard
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="ic-btn-secondary whitespace-nowrap"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="ic-btn-secondary whitespace-nowrap">
                Login
              </Link>
              <Link to="/register" className="ic-btn-primary whitespace-nowrap">
                Get Started
              </Link>
            </>
          )}
        </div>

        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <ThemeToggle compact />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-public-nav"
            className="inline-flex items-center gap-2 px-3 min-h-[44px] rounded-lg border text-sm font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-control)',
              color: 'var(--text-primary)',
            }}
          >
            {mobileOpen ? <IconClose size={18} /> : <IconMenu size={18} />}
            <span>{mobileOpen ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-public-nav"
          className="lg:hidden border-t px-4 py-4 space-y-2"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] flex items-center"
                style={({ isActive }) => ({
                  backgroundColor: isActive ? 'var(--bg-subtle)' : 'transparent',
                  color: isActive ? 'var(--brand-link)' : 'var(--text-primary)',
                })}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="pt-3 border-t flex flex-col gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
            {user ? (
              <>
                <Link to={dashboardPath} onClick={() => setMobileOpen(false)} className="ic-btn-primary w-full">
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    await logout();
                    setMobileOpen(false);
                    navigate('/');
                  }}
                  className="ic-btn-secondary w-full"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="ic-btn-secondary w-full">
                  Login
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="ic-btn-primary w-full">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
