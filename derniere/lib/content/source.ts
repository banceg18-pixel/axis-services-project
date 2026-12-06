/**
 * Interface unique de source de contenu — MISSION §34.4.
 * Les composants consomment cette interface, jamais WordPress directement.
 * Implémentations : LocalContentSource (content/*.json), et à terme
 * WordPressRestSource / WpGraphQLSource (sélection via CONTENT_SOURCE).
 */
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

export interface ContentSource {
  getBureaux(): Promise<Bureau[]>;
  getBureau(slug: string): Promise<Bureau | null>;
  getProvinces(): Promise<Province[]>;
  getProvince(slug: string): Promise<Province | null>;
  getNews(params?: { page?: number; pageSize?: number }): Promise<Paginated<NewsArticle>>;
  getArticle(slug: string): Promise<NewsArticle | null>;
  getPage(slug: string): Promise<Page | null>;
  /** Pages de contenu génériques extraites (route catch-all). */
  getContentPage(slug: string): Promise<ContentPage | null>;
  getAllContentPages(): Promise<ContentPage[]>;
  getFaq(): Promise<FaqItem[]>;
  getReviews(): Promise<Review[]>;
}
