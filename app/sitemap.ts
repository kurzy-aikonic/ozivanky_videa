import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/objednat', '/obchodni-podminky', '/ochrana-osobnich-udaju'].map((p) => ({ url: SITE_URL + p }));
}
