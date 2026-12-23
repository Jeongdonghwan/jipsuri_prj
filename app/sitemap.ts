import type { MetadataRoute } from 'next';
import { SITE_URL, UPDATED } from '../lib/site';
import { ROUTES, getTestPosts, encPath } from '../lib/test';

// 주소 시험(2026-12-23): /main·/intro·목록 3개 + 열린 시험 글(TEST_WAVE)만. 키워드 5,500쪽과 예전 허브는 app_hold/ 에 두고 내지 않는다.
const MOD = new Date(UPDATED);
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/main`, lastModified: MOD, changeFrequency: 'weekly', priority: 1 },
    ...ROUTES.map((r) => ({ url: `${SITE_URL}/${r}`, lastModified: MOD, changeFrequency: 'weekly' as const, priority: 0.8 })),
    { url: `${SITE_URL}/intro`, lastModified: MOD, changeFrequency: 'monthly', priority: 0.8 },
    ...getTestPosts().map((p) => ({ url: `${SITE_URL}${encPath(p.path)}`, lastModified: MOD, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
