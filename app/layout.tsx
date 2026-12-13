import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Online Driving License System · Department of Transport Management',
  description: 'Department of Transport Management — Driving License Search and Verification.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
