import axios from 'axios';
import type { SearchResponse } from '../types/packageTypes';

const BASE_URL = process.env.REACT_APP_API_URL;

export const searchPackages = async (
  query: string,
  signal?: AbortSignal,
): Promise<SearchResponse> => {
  const res = await axios.get<SearchResponse>(
    `${BASE_URL}/api/v1/web/search/`,
    {
      params: { q: query },
      signal,
    },
  );
  return res.data;
};
