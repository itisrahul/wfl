import { ALL_POSTS } from '@/lib/posts';
import { SITE_URL } from '@/config/site';

export default function sitemap() {
  const staticPages = [
    { url: SITE_URL,                         changeFrequency: 'weekly'  as const, priority: 1.0 },
    { url: `${SITE_URL}/health`,             changeFrequency: 'weekly'  as const, priority: 0.9 },
    { url: `${SITE_URL}/finance`,            changeFrequency: 'weekly'  as const, priority: 0.9 },
    { url: `${SITE_URL}/nutrition`,          changeFrequency: 'weekly'  as const, priority: 0.9 },
    { url: `${SITE_URL}/lifestyle`,          changeFrequency: 'weekly'  as const, priority: 0.9 },
    { url: `${SITE_URL}/score`,              changeFrequency: 'monthly' as const, priority: 0.95 },
    { url: `${SITE_URL}/plans`,              changeFrequency: 'monthly' as const, priority: 0.8 },
    { url: `${SITE_URL}/about`,              changeFrequency: 'yearly'  as const, priority: 0.4 },
    { url: `${SITE_URL}/contact`,            changeFrequency: 'yearly'  as const, priority: 0.3 },
    { url: `${SITE_URL}/privacy-policy`,     changeFrequency: 'yearly'  as const, priority: 0.3 },
  ];

  const blogPages = ALL_POSTS.map(p => ({
    url:              `${SITE_URL}/blog/${p.slug}`,
    changeFrequency:  'monthly' as const,
    priority:         0.7,
    lastModified:     new Date(p.date),
  }));

  return [...staticPages, ...blogPages];
}
