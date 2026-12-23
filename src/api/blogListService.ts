import { cachedGet } from './http';

const BASE_URL = process.env.REACT_APP_API_URL;

export const fetchBlogList = async () => {
  try {
    return await cachedGet<any>(`${BASE_URL}/api/v1/web/blogs`);
  } catch (error) {
    console.error('Error fetching blogs:', error);
    throw error;
  }
};
