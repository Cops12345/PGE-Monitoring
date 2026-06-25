'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  BarChart2, Calendar, Activity, Users, Settings,
  HelpCircle, Search, Bell, Grid, Moon, Languages, LogOut,
  PanelLeftClose, PanelLeftOpen
} from 'lucide-react';

const menuItems = [
  { href: '/dashboard', icon: BarChart2, label: 'Analytics', section: 'DASHBOARDS' },
  { href: '/dashboard/calendar', icon: Calendar, label: 'Smart Calendar' },
  { href: '/dashboard/sentiment', icon: Activity, label: 'Sentiment Data' },
  { href: '/dashboard/users', icon: Users, label: 'User Management' },
  { href: '/dashboard/logs', icon: Activity, label: 'Users Logs', section: 'SYSTEM' },
];

const Sidebar = ({ collapsed, setCollapsed }) => {
  const pathname = usePathname();

  return (
    <aside
      className={`sidebar${collapsed ? ' collapsed' : ''}`}
      aria-expanded={!collapsed}
    >
      {/* Header: logo + collapse button */}
      <div className="sidebar-header">
        <img
          src="/logo-pge.png"
          alt="Pertamina Geothermal Energy"
          className="sidebar-logo"
          style={{ opacity: collapsed ? 0 : 1 }}
        />
        <button
          className="sidebar-collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
          title={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      {/* Nav menu */}
      <nav className="sidebar-menu">
        {menuItems.map((item, idx) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <div key={item.href}>
              {item.section && (
                <div className="menu-label">{item.section}</div>
              )}
              <Link
                href={item.href}
                className={`menu-item${isActive ? ' active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} style={{ flexShrink: 0 }} />
                {!collapsed && (
                  <span className="menu-item-label">{item.label}</span>
                )}
              </Link>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="sidebar-footer">
        <Link href="/settings" className="footer-item" title={collapsed ? 'Settings' : undefined}>
          <Settings size={18} style={{ flexShrink: 0 }} />
          {!collapsed && <span>Settings</span>}
        </Link>
        <Link href="/support" className="footer-item" title={collapsed ? 'Support' : undefined}>
          <HelpCircle size={18} style={{ flexShrink: 0 }} />
          {!collapsed && <span>Support</span>}
        </Link>
      </div>
    </aside>
  );
};

const Header = () => {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <header className="topbar">
      <div className="search-bar">
        <Search size={18} color="var(--text-muted)" />
        <input type="text" placeholder="Search (Ctrl+/)" />
      </div>

      <div className="topbar-actions">
        <button className="icon-btn"><Languages size={18} /></button>
        <button className="icon-btn"><Moon size={18} /></button>
        <button className="icon-btn"><Grid size={18} /></button>
        <button className="icon-btn"><Bell size={18} /></button>
        <button className="icon-btn" onClick={handleLogout} title="Logout">
          <LogOut size={18} color="#EF4444" />
        </button>

        <div className="user-profile">
          <div className="avatar">AA</div>
          <div className="user-info">
            <span className="user-name">Admin Area</span>
            <span className="user-role">Lahendong</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default function DashboardLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);

  // Persist preference di localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    if (saved !== null) setCollapsed(saved === 'true');
  }, []);

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', String(collapsed));
  }, [collapsed]);

  return (
    <div className="dashboard-layout">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <main className={`main-content${collapsed ? ' collapsed' : ''}`}>
        <Header />
        <div className="page-container">
          {children}
        </div>
      </main>
    </div>
  );
}
