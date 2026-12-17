// Collection slugs match the gallery reference on each service by default.
export const collections = [
  {
    slug: 'weddings',
    name: 'Two of us',
    label: 'Weddings & Couples',
    description:
      'A hand held under the table. The walk back down the aisle. Wedding and couple portraits in the spaces between rituals.',
  },
  {
    slug: 'portraits',
    name: 'In character',
    label: 'Portraits & Lifestyle',
    description:
      'Faces in changing light, from the last sun of the afternoon to the hard edge of a studio shadow.',
  },
  {
    slug: 'nature',
    name: 'Island light',
    label: 'Nature & Travel',
    description:
      'Follow the line where the sea meets the Sri Lankan coast, from the first light to the last.',
  },
  {
    slug: 'events',
    name: 'After hours',
    label: 'Events & Celebrations',
    description: 'The candles are lit, the lights go down and the dance floor fills.',
  },
  {
    slug: 'culture',
    name: 'Threads of colour',
    label: 'Culture & Ceremonies',
    description: 'Colour, gestures and the care that goes into a celebration.',
  },
  {
    slug: 'graduation',
    name: 'Caps in the air',
    label: 'Graduation & Academic',
    description: 'One last photograph together before everyone goes their separate ways.',
  },
  {
    slug: 'family',
    name: 'Close to home',
    label: 'Family & Milestones',
    description: 'Shared expressions and familiar embraces across generations.',
  },
  {
    slug: 'commercial',
    name: 'Still life',
    label: 'Commercial & Corporate',
    description: 'Product studies in texture, reflection and the shape of light.',
  },
  {
    slug: 'sports',
    name: 'In motion',
    label: 'Sports & Performance',
    description: 'An instant of stillness in the middle of a movement.',
  },
];
export type Collection = (typeof collections)[number];
