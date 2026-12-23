import { cachedGet } from './http';
import type { BlogDetail } from '../types/blogDetailTypes';

const BASE_URL = process.env.REACT_APP_API_URL;

export const fetchBlogDetail = (slug: string): Promise<BlogDetail> =>
  cachedGet<BlogDetail>(`${BASE_URL}/api/v1/web/blogs/${slug}`);
