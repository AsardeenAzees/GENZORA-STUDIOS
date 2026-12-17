import { business } from '../config/business';
export function GET() {
  return new Response(
    'User-agent: *\nAllow: /\n' +
      (business.mode === 'launch' ? 'Sitemap: ' + business.canonical + '/sitemap.xml\n' : ''),
  );
}
