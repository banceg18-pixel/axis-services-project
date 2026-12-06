import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import type { ContentSource } from './source';
import type {
  Bureau,
  Province,
  NewsArticle,
  Page,
  ContentPage,
  Paginated,
  FaqItem,
  Review,
} from '@/types/content';

function normalizeSlug(slug: string): string {
  let s = slug.startsWith('/') ? slug : `/${slug}`;
  if (!s.endsWith('/')) s += '/';
  return s;
}

const CONTENT_DIR = path.join(process.cwd(), 'content');

function readJson<T>(file: string, fallback: T): T {
  try {
    const raw = fs.readFileSync(path.join(CONTENT_DIR, file), 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function paginate<T>(items: T[], page = 1, pageSize = 12): Paginated<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const p = Math.min(Math.max(1, page), totalPages);
  const start = (p - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total, page: p, pageSize, totalPages };
}

export class LocalContentSource implements ContentSource {
  async getBureaux(): Promise<Bureau[]> {
    return readJson<Bureau[]>('locations.json', []);
  }

  async getBureau(slug: string): Promise<Bureau | null> {
    const all = await this.getBureaux();
    return all.find((b) => b.slug === slug) ?? null;
  }

  async getProvinces(): Promise<Province[]> {
    return readJson<Province[]>('provinces.json', []);
  }

  async getProvince(slug: string): Promise<Province | null> {
    const all = await this.getProvinces();
    return all.find((p) => p.slug === slug) ?? null;
  }

  async getNews(params?: { page?: number; pageSize?: number }): Promise<Paginated<NewsArticle>> {
    const all = readJson<NewsArticle[]>('news.json', []);
    all.sort((a, b) => (a.date < b.date ? 1 : -1));
    return paginate(all, params?.page ?? 1, params?.pageSize ?? 12);
  }

  async getArticle(slug: string): Promise<NewsArticle | null> {
    const all = readJson<NewsArticle[]>('news.json', []);
    return all.find((a) => a.slug === slug) ?? null;
  }

  async getPage(slug: string): Promise<Page | null> {
    const pages = readJson<Page[]>('pages.json', []);
    return pages.find((p) => p.slug === slug) ?? null;
  }

  async getContentPage(slug: string): Promise<ContentPage | null> {
    const all = readJson<ContentPage[]>('pages.json', []);
    const target = normalizeSlug(decodeURIComponent(slug));
    return all.find((p) => p.slug === target) ?? null;
  }

  async getAllContentPages(): Promise<ContentPage[]> {
    return readJson<ContentPage[]>('pages.json', []);
  }

  async getFaq(): Promise<FaqItem[]> {
    return readJson<FaqItem[]>('faq.json', []);
  }

  async getReviews(): Promise<Review[]> {
    return readJson<Review[]>('reviews.json', []);
  }
}
