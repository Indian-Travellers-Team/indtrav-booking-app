export interface Review {
  id: string;
  name: string;
  date: string; // ISO date
  rating: number; // 1-5
  text: string;
  trip?: string;
  source: 'google' | 'website';
}

export interface ReviewSummary {
  rating: number;
  count: number;
  googleUrl: string;
}

export interface NewReview {
  name: string;
  trip: string;
  rating: number;
  text: string;
}
