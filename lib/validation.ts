export type RecordInput = {
  licenseNumber: string;
  name: string;
  parentSpouse: string;
  dob: string;
  passportNumber: string;
  address: string;
  issueDate: string;
  returnDate: string;
  bloodGroup: string;
  category: string;
  licenseOffice: string;
  citizenshipNumber: string;
  contactNumber: string;
  issuedBy: string;
  photoData: string;
  signatureData: string;
};

export const LICENSE_PATTERN = /^\d{2}-\d{2}-\d{8}$/;

export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function validateRecord(value: unknown): { data?: RecordInput; errors: Record<string, string> } {
  const input = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const text = (key: keyof RecordInput) => typeof input[key] === 'string' ? (input[key] as string).trim() : '';
  const data: RecordInput = {
    licenseNumber: text('licenseNumber'), name: text('name'), parentSpouse: text('parentSpouse'),
    dob: text('dob'), passportNumber: text('passportNumber'), address: text('address'),
    issueDate: text('issueDate'), returnDate: text('returnDate'), bloodGroup: text('bloodGroup'),
    category: text('category'), licenseOffice: text('licenseOffice'),
    citizenshipNumber: text('citizenshipNumber'), contactNumber: text('contactNumber'),
    issuedBy: text('issuedBy'), photoData: text('photoData'), signatureData: text('signatureData'),
  };
  const errors: Record<string, string> = {};
  if (!LICENSE_PATTERN.test(data.licenseNumber)) errors.licenseNumber = 'Use XX-XX-XXXXXXXX.';
  for (const key of ['name', 'parentSpouse', 'address', 'category'] as const) {
    if (!data[key] || data[key].length > 120) errors[key] = 'Required, up to 120 characters.';
  }
  if (!isValidDate(data.dob)) errors.dob = 'Use a valid YYYY-MM-DD date.';
  if (!isValidDate(data.issueDate)) errors.issueDate = 'Use a valid YYYY-MM-DD date.';
  if (!isValidDate(data.returnDate) || data.returnDate < data.issueDate) errors.returnDate = 'Use a date on or after the issue date.';
  if (data.passportNumber.length > 40) errors.passportNumber = 'Up to 40 characters.';
  if (data.bloodGroup.length > 12) errors.bloodGroup = 'Up to 12 characters.';
  for (const key of ['licenseOffice', 'citizenshipNumber', 'contactNumber', 'issuedBy'] as const) {
    if (data[key].length > 80) errors[key] = 'Up to 80 characters.';
  }
  for (const key of ['photoData', 'signatureData'] as const) {
    if (!data[key]) continue;
    const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(data[key]);
    if (!match || Buffer.byteLength(match[2], 'base64') > 1_000_000) errors[key] = 'Upload a PNG, JPG, or WebP under 1 MB.';
  }
  return { data: Object.keys(errors).length ? undefined : data, errors };
}
