import { services } from './services';
import { moods } from './moods';

export type Mode = 'development' | 'preview' | 'launch';
export function publicationMode(value?: string): Mode {
  if (value === 'launch' || value === 'development') return value;
  return 'preview';
}
export const mode = publicationMode(
  process.env.PUBLICATION_MODE ?? (import.meta.env?.DEV ? 'development' : 'preview'),
);
export const business = {
  name: 'Genzora Studios',
  displayName: 'GENZORA',
  pronunciation: 'Jen-ZOR-ah',
  tagline: 'Feel the moment. Keep it forever.',
  photographer: {
    name: '',
    portrait: '',
    biography: '',
    interests: '',
    experience: '',
    philosophy: '',
    equipment: '',
    qualifications: '',
    achievements: '',
  },
  whatsapp: '+94758396064',
  phone: '+94758396064',
  email: 'azeesasardeen@gmail.com',
  canonical: '',
  socials: {
    Instagram: 'https://www.instagram.com/aesthetic.visuals.off/',
    Facebook: '',
    LinkedIn: '',
    YouTube: '',
    TikTok: '',
  } as Record<string, string>,
  location: 'Trincomalee, Sri Lanka',
  regions: ['Sri Lanka'],
  languages: ['Tamil', 'English', 'Sinhala'],
  travel: 'Islandwide',
  locale: 'en',
  locales: ['en', 'ta', 'si'],
  currency: 'LKR',
  services,
  moods,
  mode,
  slides: ['amber-light', 'wedding-embrace', 'coastal-wind', 'palms-at-sunset', 'stage-lights'],
  features: { frameFinder: true, audio: false, films: false, analytics: false },
  theme: 'dark',
  analytics: { provider: '' },
  audio: { file: '', title: '', author: '', source: '', license: '', verified: false },
  seo: {
    title: 'Independent photography studio',
    description:
      'Discover portrait, wedding, event and landscape photography styles with Genzora Studios. Explore collections and plan a photography inquiry.',
  },
  approvals: { business: false, media: false },
  pricing: [] as { name: string; price: string; approved: boolean }[],
  testimonials: [] as { name: string; quote: string; approved: boolean }[],
  stories: [] as {
    title: string;
    text: string;
    photo: string;
    approved: boolean;
    type: 'Project' | 'Behind the scenes' | 'Collaboration';
  }[],
  faqs: [
    [
      'Can I inquire before I have a date?',
      'Yes. Leave the date open and tell us what you have in mind. A quotation and availability need to be agreed before a booking is confirmed.',
    ],
    [
      'What if my occasion isn’t listed?',
      'Choose Custom Photography and describe the people, place and moments you would like photographed.',
    ],
    [
      'How do I choose a style?',
      'Try Find Your Frame or browse the portfolio by mood. You can also leave your preferred style open in the inquiry.',
    ],
    [
      'How do I ask about travel and pricing?',
      'Include the town or venue and how much of the day you want covered. Ask the studio to confirm travel, availability and a quotation for your plans.',
    ],
    [
      'What about venue permissions?',
      'Check with the venue and organisers first. Tell us about any private moments, restricted spaces or rules on flash photography.',
    ],
  ],
};
export function validEmail(email: string) {
  return /^[a-z\d._+-]+@[a-z\d.-]+\.[a-z]{2,}$/i.test(email);
}
export function safeUrl(input: string) {
  try {
    const u = new URL(input);
    return (
      u.protocol === 'https:' &&
      !!u.hostname.includes('.') &&
      !u.username &&
      !u.password &&
      !/[\s\\]/.test(input)
    );
  } catch {
    return false;
  }
}
export function safeSocial(label: string, value: string) {
  const domains: Record<string, string> = {
    Instagram: 'instagram.com',
    Facebook: 'facebook.com',
    LinkedIn: 'linkedin.com',
    YouTube: 'youtube.com',
    TikTok: 'tiktok.com',
  };
  if (!safeUrl(value)) return false;
  const u = new URL(value);
  return (
    (u.hostname === domains[label] || u.hostname === 'www.' + domains[label]) && u.pathname.length > 1
  );
}
export function canPlay(b: typeof business) {
  const a = b.audio;
  return (
    b.features.audio &&
    a.verified &&
    !!a.author &&
    !!a.title &&
    !!a.license &&
    safeUrl(a.source) &&
    /^\/audio\/[\w-]+\.(mp3|ogg|m4a)$/.test(a.file)
  );
}
