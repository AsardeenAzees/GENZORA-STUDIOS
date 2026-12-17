export interface Mood {
  id: string;
  name: string;
  description: string;
  color: string;
  services: string[];
}
export const moods: Mood[] = [
  {
    id: 'cinematic',
    name: 'Cinematic',
    description:
      'Deep shadows and a sliver of light. A still that feels like the opening scene of a film.',
    color: '#d3ff42',
    services: ['weddings', 'portraits'],
  },
  {
    id: 'monochrome',
    name: 'Timeless Monochrome',
    description: 'In black and white, a glance or the way two hands meet takes centre stage.',
    color: '#f5f3ee',
    services: ['portraits', 'weddings'],
  },
  {
    id: 'flash',
    name: 'Direct Flash',
    description: 'Bright faces, sharp shadows and the energy of a night out, caught up close.',
    color: '#ff9378',
    services: ['events', 'graduation'],
  },
  {
    id: 'warm',
    name: 'Warm & Nostalgic',
    description: 'Honeyed light and film-like colours, like a favourite print in a family album.',
    color: '#ffc285',
    services: ['family', 'weddings'],
  },
  {
    id: 'soft',
    name: 'Soft & Dreamy',
    description: 'Gentle colour and a veil of light give quiet, intimate moments room to breathe.',
    color: '#f5cce7',
    services: ['weddings', 'family'],
  },
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Deliberate poses and clean lines put the emphasis on your own sense of style.',
    color: '#66d9ff',
    services: ['portraits', 'commercial'],
  },
  {
    id: 'moody',
    name: 'Moody & Dramatic',
    description:
      'A bold silhouette, rich colour and just enough detail to leave something to the imagination.',
    color: '#b7aaff',
    services: ['portraits', 'nature'],
  },
  {
    id: 'documentary',
    name: 'Natural Documentary',
    description: 'The unplanned laugh, the last hug. Follow the day in the light that’s already there.',
    color: '#a5efc8',
    services: ['culture', 'events'],
  },
];
export const moodById = (id: string) => moods.find((m) => m.id === id);
