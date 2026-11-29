import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from './Navbar';
import {
  IconActivity,
  IconClose,
  IconCpu,
  IconGrid,
  IconJobs,
  IconMenu,
  IconNode,
  IconPlus,
  IconSettings,
  IconShield,
  IconUser,
  IconWallet,
  InterComputeMark,
} from './Icons';

interface NavGroup {
  label: string;
  items: { to: string; label: string; icon: React.ReactNode; end?: boolean }[];
}

export function DashboardLayout({
  role,
  title,
  subtitle,
  actions,
  children,
}: {
  role: 'customer' | 'provider';
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const customerGroups: NavGroup[] = [
    {
      label: 'Workloads',
      items: [
        { to: '/customer/dashboard', label: 'Overview', icon: <IconGrid size={18} />, end: true },
        { to: '/customer/jobs/new', label: 'Submit Workload', icon: <IconPlus size={18} /> },
        { to: '/customer/jobs', label: 'My Jobs', icon: <IconJobs size={18} />, end: true },
        { to: '/customer/results', label: 'Results', icon: <IconActivity size={18} /> },
      ],
    },
    {
      label: 'Network & Account',
      items: [
        { to: '/customer/resources', label: 'Available Resources', icon: <IconNode size={18} /> },
        { to: '/customer/usage', label: 'Usage & Billing', icon: <IconWallet size={18} /> },
        { to: '/customer/profile', label: 'Profile', icon: <IconUser size={18} /> },
        { to: '/customer/settings', label: 'Settings', icon: <IconSettings size={18} /> },
      ],
    },
  ];

  const providerGroups: NavGroup[] = [
    {
      label: 'Infrastructure',
      items: [
        { to: '/provider/dashboard', label: 'Overview', icon: <IconGrid size={18} />, end: true },
        { to: '/provider/devices', label: 'My Devices', icon: <IconNode size={18} /> },
        { to: '/provider/monitoring', label: 'Resource Monitoring', icon: <IconActivity size={18} /> },
        { to: '/provider/verification', label: 'Verification', icon: <IconShield size={18} /> },
      ],
    },
    {
      label: 'Execution & Rewards',
      items: [
        { to: '/provider/jobs', label: 'Available Jobs', icon: <IconCpu size={18} /> },
        { to: '/provider/history', label: 'Execution History', icon: <IconJobs size={18} /> },
        { to: '/provider/earnings', label: 'Earnings & Rewards', icon: <IconWallet size={18} /> },
      ],
    },
    {
      label: 'Account',
      items: [
        { to: '/provider/profile', label: 'Profile', icon: <IconUser size={18} /> },
        { to: '/provider/settings', label: 'Settings', icon: <IconSettings size={18} /> },
      ],
    },
  ];

  const groups = role === 'customer' ? customerGroups : providerGroups;

  const renderNavContent = (isCollapsed: boolean, onNavigate?: () => void) => (
    <div className="flex flex-col h-full justify-between">
      <div className="space-y-5">
        {groups.map((group) => (
          <div key={group.label} className="space-y-1">
            {!isCollapsed && (
              <div
                className="px-3 text-xs font-semibold uppercase tracking-wider"
                style={{ color: 'var(--text-secondary)' }}
              >
                {group.label}
              </div>
            )}
            <nav aria-label={group.label} className="space-y-1">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onNavigate}
                  title={isCollapsed ? item.label : undefined}
                  aria-label={item.label}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors min-h-[44px]"
                  style={({ isActive }) => ({
                    backgroundColor: isActive ? 'var(--bg-subtle)' : 'transparent',
                    color: isActive ? 'var(--brand-link)' : 'var(--text-primary)',
                    fontWeight: isActive ? 600 : 500,
                    borderLeft: isActive ? '3px solid var(--brand-primary)' : '3px solid transparent',
                  })}
                >
                  <span className="shrink-0">{item.icon}</span>
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="pt-4 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
        {!isCollapsed && (
          <Link
            to="/network"
            onClick={onNavigate}
            className="block px-3 py-2 text-xs font-medium hover:underline"
            style={{ color: 'var(--brand-link)' }}
          >
            Public Network Explorer
          </Link>
        )}
        <button
          type="button"
          onClick={async () => {
            await logout();
            onNavigate?.();
            navigate('/login');
          }}
          className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] hover:opacity-80"
          style={{
            backgroundColor: 'var(--bg-muted)',
            color: 'var(--text-primary)',
          }}
        >
          {isCollapsed ? 'Exit' : 'Sign Out'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex flex-col" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <a href="#dashboard-main" className="skip-link">
        Skip to workspace content
      </a>

      <div className="flex flex-1 min-w-0">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 border-r transition-all duration-150 ${
            collapsed ? 'w-[76px]' : 'w-[252px]'
          }`}
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div
            className="h-16 px-4 border-b flex items-center justify-between gap-2"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 font-bold text-base truncate"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}
            >
              <span style={{ color: 'var(--brand-primary)' }} className="shrink-0">
                <InterComputeMark size={24} />
              </span>
              {!collapsed && <span className="truncate">InterCompute</span>}
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Expand sidebar navigation' : 'Collapse sidebar navigation'}
              className="p-2 rounded-md min-w-[36px] min-h-[36px] flex items-center justify-center border"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              <IconMenu size={16} />
            </button>
          </div>
          <div className="flex-1 p-3 overflow-y-auto">{renderNavContent(collapsed)}</div>
        </aside>

        {/* Mobile Drawer */}
        {mobileDrawerOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex"
            style={{ backgroundColor: 'rgba(11, 17, 30, 0.52)' }}
            onClick={() => setMobileDrawerOpen(false)}
          >
            <aside
              role="dialog"
              aria-modal="true"
              aria-label="Workspace navigation"
              className="w-72 max-w-[85vw] h-full flex flex-col border-r"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                className="h-16 px-4 border-b flex items-center justify-between"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span
                  className="inline-flex items-center gap-2 font-bold text-base"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span style={{ color: 'var(--brand-primary)' }}>
                    <InterComputeMark size={24} />
                  </span>
                  InterCompute
                </span>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-md"
                >
                  <IconClose size={18} />
                </button>
              </div>
              <div className="flex-1 p-3 overflow-y-auto">
                {renderNavContent(false, () => setMobileDrawerOpen(false))}
              </div>
            </aside>
          </div>
        )}

        {/* Main column */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header
            className="h-16 px-4 sm:px-6 border-b flex items-center justify-between gap-3 sticky top-0 z-30"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open workspace menu"
                className="lg:hidden inline-flex items-center gap-2 px-3 min-h-[44px] rounded-lg border text-sm font-medium"
                style={{
                  borderColor: 'var(--border-control)',
                  color: 'var(--text-primary)',
                }}
              >
                <IconMenu size={18} />
                <span>Menu</span>
              </button>
              <span
                className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wide shrink-0"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--brand-link)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                {role === 'customer' ? 'Customer Console' : 'Provider Console'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                  {user?.fullName}
                </div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {user?.email}
                </div>
              </div>
              <ThemeToggle compact />
            </div>
          </header>

          <main id="dashboard-main" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">{title}</h1>
                {subtitle && (
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                    {subtitle}
                  </p>
                )}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
            </div>
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
