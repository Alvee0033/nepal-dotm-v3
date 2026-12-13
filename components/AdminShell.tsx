'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

type NavKey = 'dashboard' | 'records' | 'new' | 'settings';

function NavIcon({ name }: { name: NavKey }) {
  const props = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true };
  if (name === 'dashboard') {
    return (
      <svg {...props}>
        <rect x="3" y="3" width="7" height="9" rx="1.5" />
        <rect x="14" y="3" width="7" height="5" rx="1.5" />
        <rect x="14" y="12" width="7" height="9" rx="1.5" />
        <rect x="3" y="16" width="7" height="5" rx="1.5" />
      </svg>
    );
  }
  if (name === 'records') {
    return (
      <svg {...props}>
        <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
      </svg>
    );
  }
  if (name === 'new') {
    return (
      <svg {...props}>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}

export function AdminShell({
  username,
  active,
  title,
  subtitle,
  children,
}: {
  username: string;
  active: NavKey;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  async function logout() {
    await fetch('/api/admin/session', { method: 'DELETE' });
    router.push('/admin/login');
    router.refresh();
  }

  const navItems: { key: NavKey; label: string; href: string; icon: string }[] = [
    { key: 'dashboard', label: 'Dashboard', href: '/admin', icon: 'dashboard' },
    { key: 'records', label: 'Directory', href: '/admin/records', icon: 'list' },
    { key: 'new', label: 'New Card', href: '/admin/records/new', icon: 'plus' },
    { key: 'settings', label: 'Settings', href: '/admin/settings', icon: 'settings' },
  ];

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar" aria-label="Admin navigation">
        <div className="adm-brand">
          <div className="adm-brand-badge">NP</div>
          <div>
            <strong>DOTM Nepal</strong>
            <span>DL Management Console</span>
          </div>
        </div>

        <nav className="adm-nav">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`adm-nav-item ${active === item.key || pathname === item.href ? 'is-active' : ''}`}
            >
              <NavIcon name={item.key} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="adm-sidebar-foot">
          <div className="adm-user">
            <div className="adm-avatar">{username.slice(0, 1).toUpperCase()}</div>
            <div>
              <strong>{username}</strong>
              <span>Administrator</span>
            </div>
          </div>
          <div className="adm-foot-actions">
            <Link href="/" className="adm-btn-ghost">Public Search</Link>
            <button type="button" onClick={logout} className="adm-btn-ghost">Sign out</button>
          </div>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-topbar">
          <div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <div className="adm-top-actions">
            <Link href="/" className="adm-btn-outline">Search Site</Link>
            <Link href="/admin/records/new" className="adm-btn-orange">+ New Card</Link>
            <button type="button" onClick={logout} className="adm-btn-outline adm-mobile-only">Sign out</button>
          </div>
        </header>

        <div className="adm-content">{children}</div>
      </div>

      <nav className="adm-bottom-nav" aria-label="Mobile admin navigation">
        {navItems.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className={`adm-bottom-item ${active === item.key || pathname === item.href ? 'is-active' : ''}`}
          >
            <NavIcon name={item.key} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
