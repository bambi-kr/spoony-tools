import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const BASE_URL = 'https://spoony-tools.pages.dev';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/annual-leave/', '/tax-dependent/', '/youth-2027/', '/about/', '/privacy/'];
  return routes.map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date('2026-12-28'),
  }));
}
