import { redirect } from 'next/navigation';
import { getAdmin } from '../../../../lib/auth';
import { getRecordById } from '../../../../lib/db';
import { RecordForm } from './record-form';

export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<{ edit?: string }> };

export default async function NewRecordPage({ searchParams }: Props) {
  const username = await getAdmin();
  if (!username) redirect('/admin/login');

  const sp = await searchParams;
  const editId = sp.edit ? Number(sp.edit) : null;
  const existing = editId && Number.isSafeInteger(editId) && editId > 0 ? getRecordById(editId) : undefined;

  return (
    <RecordForm
      username={username}
      editId={existing ? existing.id : null}
      initialRecord={
        existing
          ? {
              licenseNumber: existing.licenseNumber,
              name: existing.name,
              parentSpouse: existing.parentSpouse,
              dob: existing.dob,
              passportNumber: existing.passportNumber,
              address: existing.address,
              issueDate: existing.issueDate,
              returnDate: existing.returnDate,
              bloodGroup: existing.bloodGroup,
              category: existing.category,
              licenseOffice: existing.licenseOffice,
              citizenshipNumber: existing.citizenshipNumber,
              contactNumber: existing.contactNumber,
              issuedBy: existing.issuedBy,
              photoData: existing.photoData,
              signatureData: existing.signatureData,
            }
          : undefined
      }
    />
  );
}
