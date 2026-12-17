export interface Filters {
  service: string;
  mood: string;
  occasion: string;
}
export interface Frame {
  service: string;
  moods: string[];
  subcategory: string;
}
export function matches(p: Frame, f: Filters) {
  return (
    (!f.service || f.service === p.service) &&
    (!f.mood || p.moods.includes(f.mood)) &&
    (!f.occasion || p.subcategory === f.occasion)
  );
}
export function normalizeFilters(input: URLSearchParams, available: Frame[]): Filters {
  const service = available.some((p) => p.service === input.get('service'))
    ? input.get('service')!
    : '';
  const mood = available.some((p) => p.moods.includes(input.get('mood') || ''))
    ? input.get('mood')!
    : '';
  const occasion = available.some(
    (p) => (!service || p.service === service) && p.subcategory === input.get('occasion'),
  )
    ? input.get('occasion')!
    : '';
  return { service, mood, occasion };
}
