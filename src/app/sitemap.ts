import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const BASE_URL = 'https://spoony-tools.econ-note.workers.dev';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    '',
    '/salary-2027/',
    '/annual-leave/',
    '/severance/',
    '/tax-dependent/',
    '/pension-tax/',
    '/youth-2027/',
    '/weekly-holiday/',
    '/about/',
    '/privacy/',
  ];
  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date('2026-12-28'),
  }));
}
