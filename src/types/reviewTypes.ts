export type ReviewSource = 'website' | 'google';

export interface Review {
  id: number;
  name: string;
  date: string; // ISO date
  rating: number; // 1-5
  text: string;
  trip: string;
  source: ReviewSource;
}

export interface ReviewSummary {
  average: number;
  total: number;
  breakdown: Record<'1' | '2' | '3' | '4' | '5', number>;
  sources: Record<ReviewSource, number>;
}

export interface ReviewPage {
  count: number;
  page: number;
  total_pages: number;
  results: Review[];
  summary: ReviewSummary;
  trips: string[];
}

export interface ReviewQuery {
  page?: number;
  pageSize?: number;
  rating?: string;
  source?: string;
  trip?: string;
}

export interface NewReview {
  name: string;
  email: string;
  mobile: string;
  trip: string;
  rating: number;
  text: string;
  website: string; // honeypot: stays empty for real people
}

export type ReviewErrors = Partial<Record<keyof NewReview | 'form', string>>;
