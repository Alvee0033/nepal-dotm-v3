'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

type NavKey = 'dashboard' | 'records' | 'new' | 'settings';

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
            className={`adm-bottom-item ${active === item.key ? 'is-active' : ''}`}
          >
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
