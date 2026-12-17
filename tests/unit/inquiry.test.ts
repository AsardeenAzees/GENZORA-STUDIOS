import { describe, expect, it } from 'vitest';
import { moods } from '../../src/config/moods';
import {
  isVisibleService,
  serviceById,
  services,
  validateServices,
  visibleServices,
} from '../../src/config/services';
import {
  inquiryMessage,
  limits,
  localToday,
  normalizePhone,
  validateInquiry,
  whatsappUrl,
  type Inquiry,
} from '../../src/lib/inquiry';

const request: Inquiry = {
  name: 'A & B',
  service: 'Weddings & Couples',
  occasion: 'Poruwa ceremony',
  needsDescription: false,
  custom: '',
  date: '',
  location: '',
  mood: '',
  budget: '',
  requirements: '',
  coverage: '',
  notes: '',
};

describe('Service publication and lookup', () => {
  it('keeps visible services consistent with style IDs and display order', () => {
    expect(
      validateServices(
        services,
        moods.map((mood) => mood.id),
      ),
    ).toEqual([]);
    const sorted = services.filter(isVisibleService).sort((a, b) => a.order - b.order);
    expect(visibleServices).toEqual(sorted);
    for (const service of services) {
      expect(serviceById(service.id)).toBe(isVisibleService(service) ? service : undefined);
    }
    expect(serviceById('__proto__')).toBeUndefined();
    expect(serviceById(null)).toBeUndefined();
  });

  it('separates published inquiry categories from hidden, planned or unavailable services', () => {
    const item = { ...services[0], published: true };
    for (const status of ['bookable', 'inquiry'] as const) {
      expect(isVisibleService({ ...item, status })).toBe(true);
      expect(isVisibleService({ ...item, status, published: false })).toBe(false);
    }
    for (const status of ['planned', 'inspiration', 'future', 'disabled'] as const) {
      expect(isVisibleService({ ...item, status })).toBe(false);
    }
  });

  it('rejects invalid slugs, missing metadata, repeated IDs, unapproved occasions and unknown styles', () => {
    const sample = { ...visibleServices[0], occasions: ['Portrait'] };
    expect(validateServices([sample, sample])).toContainEqual(expect.stringMatching(/Duplicate/));
    expect(validateServices([{ ...sample, slug: '../bad' }])).toContainEqual(
      expect.stringMatching(/invalid/),
    );
    expect(validateServices([{ ...sample, detail: '' }])).toContainEqual(
      expect.stringMatching(/Incomplete/),
    );
    expect(validateServices([{ ...sample, unconfirmed: ['Portrait'] }])).toContainEqual(
      expect.stringMatching(/approval/),
    );
    expect(validateServices([sample], [])).toContainEqual(expect.stringMatching(/styles/));
    expect(validateServices([])).toContainEqual(expect.stringMatching(/Enable/));
  });
});

describe('WhatsApp', () => {
  it('handles punctuation and requires international digits', () => {
    expect(normalizePhone(' +1 (202) 555-0111 ')).toBe('12025550111');
    expect(whatsappUrl('12025550111')).toBe('https://wa.me/12025550111');
    for (const invalid of [
      '',
      '0771234567',
      'www.example.com',
      '123',
      '+0',
      '1234567890123456',
      '+94(0)712345678',
      '12345678&text=oops',
    ]) {
      expect(normalizePhone(invalid)).toBe('');
      expect(whatsappUrl(invalid, 'hello')).toBe('');
    }
  });

  it('encodes the whole message as a single parameter, including multilingual text', () => {
    const message = 'A & B + friends?\nசரி #1, සිංහල ✨ %20 &foo=bar';
    const url = new URL(whatsappUrl('+1 (202) 555-0111', message));
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/12025550111');
    expect(url.hash).toBe('');
    expect([...url.searchParams.entries()]).toEqual([['text', message]]);
  });
});

describe('Inquiry fields', () => {
  it('uses the visitor’s calendar date and allows an undecided date', () => {
    expect(localToday(new Date(2026, 0, 2, 0, 1))).toBe('2026-01-02');
    const today = '2026-12-17';
    for (const date of ['', today, '2028-02-29'])
      expect(validateInquiry({ ...request, date }, today)).toEqual({});
    for (const date of ['2026-12-16', '2027-02-29', '2028-14-17', 'not a date', '2027-1-1']) {
      expect(validateInquiry({ ...request, date }, today).date).toBeTruthy();
    }
  });

  it('validates names, category, custom details and the length of each free-text field', () => {
    const errors = validateInquiry({ ...request, name: ' ', service: '', needsDescription: true });
    expect(Object.keys(errors)).toEqual(['name', 'service', 'custom']);
    for (const [field, limit] of Object.entries(limits)) {
      expect(validateInquiry({ ...request, [field]: 'x'.repeat(limit) })).toEqual({});
      expect(validateInquiry({ ...request, [field]: 'x'.repeat(limit + 1) })).toHaveProperty(field);
    }
  });

  it('uses plain-language labels and leaves blank optional fields out', () => {
    const message = inquiryMessage(request);
    expect(message).toContain('Hello GENZORA STUDIOS!');
    expect(message).toContain('Event or ceremony: Poruwa ceremony');
    expect(message).toContain('Preferred date: Not decided yet');
    expect(message).not.toContain('budget');
    expect(message).not.toContain('requirements');
    const custom = inquiryMessage({
      ...request,
      date: '2030-07-02',
      needsDescription: true,
      custom: 'A gathering',
      location: 'Garden',
      mood: 'Cinematic',
      budget: 'LKR',
      requirements: 'No flash',
      coverage: 'Portraits',
      notes: 'Afternoon',
    });
    for (const value of [
      '2 July 2030',
      'A gathering',
      'Garden',
      'Cinematic',
      'LKR',
      'No flash',
      'Portraits',
      'Afternoon',
    ]) {
      expect(custom).toContain(value);
    }
    expect(custom).not.toContain('Poruwa');
  });
});
