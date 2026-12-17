export const availability = [
  'bookable',
  'inquiry',
  'planned',
  'inspiration',
  'future',
  'disabled',
] as const;
export type Status = (typeof availability)[number];

export interface Service {
  id: string;
  slug: string;
  name: string;
  parentCategory: string;
  description: string;
  detail: string;
  /** The occasion names are also the subcategories shown in the inquiry. */
  occasions: string[];
  /** Kept out of both the form and service page until explicitly moved into occasions. */
  unconfirmed?: string[];
  moods: string[];
  status: Status;
  published: boolean;
  featured: boolean;
  order: number;
  regions: string[];
  featuredImage?: string;
  gallery: string;
  inquiry: { requirements: boolean; prompt: string };
  seo: { title: string; description: string };
  culturalNotes?: string;
}

type Entry = Pick<
  Service,
  'id' | 'name' | 'description' | 'detail' | 'occasions' | 'moods' | 'status' | 'order'
> &
  Partial<Omit<Service, 'slug' | 'inquiry'>> & { prompt: string; requirements?: boolean };

function category({ prompt, requirements = false, ...entry }: Entry): Service {
  return {
    slug: entry.id,
    parentCategory: 'Photography',
    featured: false,
    published: true,
    regions: [],
    gallery: entry.id,
    inquiry: { requirements, prompt },
    seo: { title: entry.name + ' photography', description: entry.description },
    ...entry,
  };
}

// Only “bookable” indicates a confirmed offering. “inquiry” accepts a request for discussion.
export const services: Service[] = [
  category({
    id: 'weddings',
    name: 'Weddings & Couples',
    status: 'inquiry',
    order: 1,
    featured: true,
    description: 'The first look, the last dance and the quiet minutes in between.',
    detail:
      'Start with the people you want close and the parts of the day you want to revisit. You might want candid photographs of the ceremony, a few portraits in the evening light or a separate session together before the wedding.',
    prompt: 'Which parts of the day would you like photographed?',
    requirements: true,
    culturalNotes:
      'Every ceremony follows its own rhythm. Let us know about key rituals, private moments and any guidance from the officiant on where and when photography is welcome.',
    moods: ['warm', 'cinematic', 'soft', 'documentary', 'monochrome'],
    occasions: [
      'Wedding',
      'Engagement',
      'Pre-wedding shoot',
      'Post-wedding shoot',
      'Wedding reception',
      'Couple shoot',
      'Anniversary',
      'Proposal',
      'Homecoming ceremony',
      'Sri Lankan traditional wedding',
      'Kandyan wedding',
      'Poruwa ceremony',
      'Hindu wedding',
      'Tamil wedding',
      'South Indian wedding',
      'Nikah ceremony',
      'Walima reception',
      'Christian wedding',
      'Mehndi ceremony',
      'Haldi ceremony',
      'Sangeet celebration',
      'Other traditional wedding ceremony',
    ],
    unconfirmed: ['Destination wedding'],
  }),
  category({
    id: 'events',
    name: 'Events & Celebrations',
    status: 'inquiry',
    order: 2,
    featured: true,
    description: 'A candlelit birthday, a long-awaited reunion or a room full of applause.',
    detail:
      'Tell us when the room will go quiet for a speech or when the surprise guest will arrive. A rough running order helps leave space for spontaneous photographs of your guests as well as the moments you have planned.',
    prompt: 'Which moments and groups should the photographer look out for?',
    moods: ['flash', 'warm', 'documentary', 'cinematic'],
    occasions: [
      'Birthday party',
      'Surprise birthday',
      'Private party',
      'Special event',
      'Family gathering',
      'Get-together',
      'Reunion',
      'Friendship celebration',
      'Farewell party',
      'Anniversary celebration',
      'Award ceremony',
      'Community event',
      'Music event',
      'Entertainment event',
      'Cultural celebration',
      'Public event',
      'Private function',
    ],
  }),
  category({
    id: 'graduation',
    name: 'Graduation & Academic',
    status: 'inquiry',
    order: 3,
    featured: true,
    description: 'A portrait in your gown, a photograph with family, one last walk across campus.',
    detail:
      'Think about the photographs you want to keep together. An individual portrait, the friends who shared your lectures and the people who came to watch you graduate may all need different meeting spots on a busy campus.',
    prompt: 'Would you like individual portraits, group photographs or event coverage?',
    culturalNotes:
      'Check campus access, official photographer restrictions and any permissions needed for students or school events before planning a session.',
    moods: ['editorial', 'warm', 'documentary', 'flash'],
    occasions: [
      'Graduation ceremony',
      'Convocation',
      'Individual graduation portrait',
      'Graduation group shoot',
      'University batch photography',
      'University event',
      'School event',
      'School prize-giving',
      'Academic award ceremony',
      'Sports meet',
      'University farewell',
      'School farewell',
      'Student society event',
      'Educational exhibition',
    ],
  }),
  category({
    id: 'culture',
    name: 'Culture & Ceremonies',
    status: 'inquiry',
    order: 4,
    featured: true,
    description: 'Family traditions, seasonal festivals and gatherings with a meaning of their own.',
    detail:
      'Some photographs begin with small details, such as a lamp being lit or a table prepared by many hands. Tell us which gestures matter to you, who should be in the frame and which moments should stay private.',
    prompt: 'Which parts of the gathering may be photographed?',
    requirements: true,
    culturalNotes:
      'Please check with the venue and organizers first. Share restrictions on access, dress, flash or sacred spaces. For private gatherings and children, discuss consent with families and guardians before arranging photographs.',
    moods: ['documentary', 'warm', 'cinematic', 'monochrome'],
    occasions: [
      'Hindu ceremony',
      'Buddhist ceremony',
      'Islamic ceremony',
      'Christian ceremony',
      'Traditional family ceremony',
      'Cultural festival',
      'Housewarming',
      'Naming ceremony',
      'First rice-feeding ceremony',
      'Ear-piercing ceremony',
      'Puberty or coming-of-age ceremony',
      'Religious celebration',
      'Temple festival',
      'Vesak celebration',
      'Thai Pongal celebration',
      'Deepavali celebration',
      'Sinhala and Tamil New Year celebration',
      'Eid celebration',
      'Christmas celebration',
      'Other cultural occasion',
    ],
  }),
  category({
    id: 'nature',
    name: 'Nature & Travel',
    status: 'inquiry',
    order: 5,
    featured: true,
    description: 'Coastal light, changing landscapes and the everyday life of a place.',
    detail:
      'A wide landscape for a print needs a different composition from a travel story for a phone screen. Tell us where the photographs will appear and whether a certain season, tide or time of day is important.',
    prompt: 'What place, subject and use do you have in mind?',
    culturalNotes:
      'Site access, local guidance and respect for wildlife may shape what can be photographed.',
    moods: ['cinematic', 'moody', 'documentary', 'warm'],
    occasions: [
      'Nature photography',
      'Landscape',
      'Wildlife',
      'Beach',
      'Travel',
      'Adventure',
      'Street photography',
      'Environmental photography',
      'Tropical photography',
      'Tourism',
      'Sunrise or sunset',
      'Rural and countryside photography',
      'Architecture and destinations',
    ],
  }),
  category({
    id: 'portraits',
    name: 'Portraits & Lifestyle',
    status: 'inquiry',
    order: 6,
    description: 'A personal portrait, a fashion story or a familiar face in a new light.',
    detail:
      'Choose a setting that feels familiar or bring a visual reference that takes you somewhere new. A single strong headshot might call for a simple background, while an editorial series could follow you through a neighbourhood.',
    prompt: 'What kind of portrait would feel like you?',
    moods: ['editorial', 'monochrome', 'moody', 'soft', 'flash'],
    occasions: [
      'Individual shoot',
      'Creative portrait',
      'Cinematic portrait',
      'Black-and-white portrait',
      'Fashion photography',
      'Streetwear',
      'Editorial photography',
      'Lifestyle photography',
      'Friendship shoot',
      'Outdoor portrait',
      'Indoor portrait',
      'Social media photography',
      'Profile photo',
      'Personal branding',
      'Professional headshot',
      'Creative concept shoot',
    ],
  }),
  category({
    id: 'family',
    name: 'Family & Milestones',
    status: 'inquiry',
    order: 7,
    description: 'A growing family, a shared anniversary or a rare afternoon with everyone together.',
    detail:
      'Consider a place that already holds memories for your family. Think about the whole group, the smaller pairings you rarely get to photograph and a shared activity that lets everyone settle in.',
    prompt: 'Which groups or moments are especially important?',
    culturalNotes:
      'For children, discuss permission with a parent or guardian first. Leave names of minors and other private details out of your initial inquiry.',
    moods: ['soft', 'warm', 'documentary', 'monochrome'],
    occasions: [
      'Family portraits',
      'Family gathering',
      'Children’s photography',
      'Baby photography',
      'Baby shower',
      'First birthday',
      'Generational portrait',
      'Personal milestone',
      'Retirement celebration',
      'Anniversary portrait',
    ],
    unconfirmed: ['Newborn photography', 'Maternity photography'],
  }),
  category({
    id: 'commercial',
    name: 'Commercial & Corporate',
    status: 'inquiry',
    order: 8,
    description: 'The people, spaces and details behind a business or a new idea.',
    detail:
      'Begin with where the images will be seen. A shopfront, a menu and a product page each ask for a different frame. A short list of subjects, intended uses and delivery formats is a good starting point for a brief.',
    prompt: 'What needs photographing and where will the images appear?',
    moods: ['editorial', 'documentary', 'moody', 'cinematic'],
    occasions: [
      'Company event',
      'Corporate gathering',
      'Conference',
      'Business opening',
      'Product launch',
      'Exhibition',
      'Professional headshots',
      'Team photography',
      'Product photography',
      'Food photography',
      'Hotel photography',
      'Restaurant photography',
      'Hospitality photography',
      'Brand campaign',
      'Promotional content',
      'E-commerce photography',
      'Social media content',
      'Small-business photography',
    ],
    unconfirmed: ['Real estate and architectural photography'],
  }),
  category({
    id: 'sports',
    name: 'Sports & Performance',
    status: 'planned',
    order: 9,
    published: false,
    description: 'From the warm-up to the final bow, a study of movement and timing.',
    detail:
      'Share the schedule, venue layout and key performances. A sideline view of a match and a portrait of an athlete after training each bring a different part of the story into focus.',
    prompt: 'Which performances or parts of the action matter most?',
    culturalNotes: 'Check venue access, performer consent and permissions for school or youth events.',
    moods: ['moody', 'cinematic', 'documentary'],
    occasions: [
      'Sports event',
      'School sports',
      'University sports',
      'Athlete portrait',
      'Dance performance',
      'Stage performance',
      'Cultural performance',
      'Concert',
      'Theatre performance',
    ],
  }),
  category({
    id: 'custom',
    name: 'Custom Photography',
    status: 'inquiry',
    order: 10,
    featuredImage: 'coastal-wind',
    description: 'Have something else in mind? Start with a few words about your idea.',
    detail:
      'Your idea can be as simple as a place, a person or a feeling. Describe the image you imagine, whether it is for a personal occasion, a creative project or a business brief. Leave any details you are still deciding open.',
    prompt: 'What would you like photographed?',
    requirements: true,
    moods: ['cinematic', 'monochrome', 'flash', 'warm', 'soft', 'editorial', 'moody', 'documentary'],
    occasions: [],
    seo: {
      title: 'Custom photography requests',
      description:
        'Describe a personal occasion, a creative concept or a business photography request in your own words.',
    },
  }),
];

export function isVisibleService(service: Service): boolean {
  return service.published && (service.status === 'bookable' || service.status === 'inquiry');
}

export const visibleServices = services.filter(isVisibleService).sort((a, b) => a.order - b.order);

export function serviceById(id: string | null | undefined): Service | undefined {
  return visibleServices.find((service) => service.id === id);
}

export function validateServices(catalog: Service[], moodIds?: string[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const service of catalog) {
    const { id, slug, status, name, description, detail, seo, occasions, moods, order } = service;
    if (seen.has(id) || slug !== id || !/^[a-z]+(?:-[a-z]+)*$/.test(id) || id === 'undecided')
      errors.push('Duplicate or invalid service ID ' + id);
    seen.add(id);
    if (!availability.includes(status) || !Number.isFinite(order))
      errors.push('Invalid availability or order for ' + id);
    if (!isVisibleService(service)) continue;
    if (
      ![name, description, detail, seo.title, seo.description, service.inquiry.prompt].every((value) =>
        value?.trim(),
      )
    )
      errors.push('Incomplete service details for ' + id);
    if (
      (id !== 'custom' && !occasions.length) ||
      new Set(occasions).size !== occasions.length ||
      occasions.some(
        (value) => !value.trim() || value === 'other' || service.unconfirmed?.includes(value),
      )
    )
      errors.push('Check occasion names and approval for ' + id);
    if (!moods.length || (moodIds && moods.some((value) => !moodIds.includes(value))))
      errors.push('Check photography styles for ' + id);
  }
  if (!catalog.some(isVisibleService)) errors.push('Enable at least one inquiry category');
  return errors;
}
