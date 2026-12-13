import { redirect } from 'next/navigation';
import { getAdmin } from '../../../lib/auth';
import { SettingsForm } from './settings-form';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const username = await getAdmin();
  if (!username) redirect('/admin/login');
  return <SettingsForm username={username} />;
}
