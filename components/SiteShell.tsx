import Link from 'next/link';
import type { ReactNode } from 'react';

export function SiteShell({ children }: { children: ReactNode }) {
  return <div className="page-shell">
    <header className="masthead">
      <img src="/emblem_of_Nepal.png" width="108" height="90" alt="Government of Nepal Emblem" />
      <div className="masthead-copy">
        <p>Government of Nepal</p>
        <p className="ministry">Ministry of Physical Infrastructure and Transport</p>
        <p className="department">Department of Transport Management</p>
        <p className="system">Online Driving License System</p>
      </div>
    </header>
    <nav className="main-nav" aria-label="Main navigation"><div className="content-width nav-inner">
      <Link href="/">Home</Link>
      <Link href="/licensecheck">License Search</Link>
      <Link href="/licensecheck">Print Check</Link>
      <Link href="/">FAQ</Link>
      <Link href="/">Guide</Link>
    </div></nav>
    {children}
    <footer>© Department of Transport Management. All Right Reserved.</footer>
  </div>;
}
