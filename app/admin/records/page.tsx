import { redirect } from 'next/navigation';
import { getAdmin } from '../../../lib/auth';
import { Directory } from './directory';

export const dynamic = 'force-dynamic';

export default async function RecordsPage() {
  const username = await getAdmin();
  if (!username) redirect('/admin/login');
  return <Directory username={username} />;
}
