import { business } from '../config/business';
import { routes } from '../lib/site';
export function GET() {
  const urls = business.canonical
    ? routes.map((url) => '<url><loc>' + business.canonical + url + '</loc></url>').join('')
    : '';
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls +
      '</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
