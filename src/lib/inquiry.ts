/** International digits only. Do not guess the country code for a local number. */
export function normalizePhone(input: string): string {
  const value = input.trim();
  if (!/^\+?[1-9][0-9 ()-]+$/.test(value) || value.includes('(0)')) return '';
  const digits = value.replace(/\D/g, '');
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : '';
}

export function whatsappUrl(phone: string, message = ''): string {
  const number = normalizePhone(phone);
  if (!number) return '';
  const query = new URLSearchParams({ text: message }).toString().replace(/\+/g, '%20');
  return 'https://wa.me/' + number + (message ? '?' + query : '');
}

export const limits = {
  name: 80,
  location: 100,
  custom: 140,
  coverage: 150,
  budget: 40,
  requirements: 180,
  notes: 300,
};

export type Inquiry = Record<keyof typeof limits, string> & {
  /** Display values from the rendered options. Do not include internal slugs in the message. */
  service: string;
  occasion: string;
  mood: string;
  date: string;
  needsDescription: boolean;
};

export type InquiryField = Exclude<keyof Inquiry, 'needsDescription'>;
export type Errors = Partial<Record<InquiryField, string>>;

export function localToday(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return [now.getFullYear(), two(now.getMonth() + 1), two(now.getDate())].join('-');
}

export function validateInquiry(input: Inquiry, today = localToday()): Errors {
  const errors: Errors = {};
  if (!input.name.trim()) errors.name = 'Please enter your first name.';
  if (!input.service.trim()) errors.service = 'Choose a category or select “Not decided yet”.';
  if (input.needsDescription && !input.custom.trim())
    errors.custom = 'Describe what you would like photographed.';
  if (input.date) {
    const date = new Date(input.date + 'T00:00:00Z');
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(input.date) ||
      !Number.isFinite(date.getTime()) ||
      date.toISOString().slice(0, 10) !== input.date
    )
      errors.date = 'Enter a valid date or leave it open.';
    else if (input.date < today) errors.date = 'Choose today or a later date, or leave it open.';
  }
  for (const field of Object.keys(limits) as Array<keyof typeof limits>) {
    if (input[field].length > limits[field])
      errors[field] = 'Please use ' + limits[field] + ' characters or fewer.';
  }
  return errors;
}

const open = 'Not decided yet';

export function inquiryMessage(input: Inquiry): string {
  const event = input.needsDescription ? input.custom.trim() : input.occasion;
  const when = input.date
    ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(
        new Date(input.date + 'T00:00:00Z'),
      )
    : open;
  return [
    'Hello GENZORA STUDIOS!',
    '',
    'I am interested in a photography session.',
    '',
    'Name: ' + input.name.trim(),
    'Photography service: ' + input.service,
    'Event or ceremony: ' + (event || open),
    'Preferred date: ' + when,
    'Location: ' + (input.location.trim() || open),
    'Preferred photography style: ' + (input.mood || open),
    ...(input.coverage.trim() ? ['Requested coverage: ' + input.coverage.trim()] : []),
    ...(input.budget.trim() ? ['Approximate budget: ' + input.budget.trim()] : []),
    ...(input.requirements.trim() ? ['Event requirements: ' + input.requirements.trim()] : []),
    ...(input.notes.trim() ? ['Additional information: ' + input.notes.trim()] : []),
    '',
    'Could you please share your availability and quotation details?',
  ].join('\n');
}
