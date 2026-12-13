import { redirect } from 'next/navigation';
import { getAdmin } from '../../lib/auth';
import { Dashboard } from './dashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const username = await getAdmin();
  if (!username) redirect('/admin/login');
  return <Dashboard username={username} />;
}
