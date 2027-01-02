import type { MetadataRoute } from 'next';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://organizer.arteve.in').replace(/\/$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  // Do not publish paths for signed-in pages or private profile data.
  return [
    { url: `${SITE_URL}/welcome`, priority: 1, changeFrequency: 'weekly' },
    { url: `${SITE_URL}/terms`, priority: 0.3, changeFrequency: 'yearly' },
    { url: `${SITE_URL}/privacy`, priority: 0.3, changeFrequency: 'yearly' },
  ];
}
