import { cachedGet } from './http';
import type { HomeResponse } from '../types/packageTypes';

const BASE_URL = process.env.REACT_APP_API_URL;

export const fetchHomeData = () =>
  cachedGet<HomeResponse>(`${BASE_URL}/api/v1/web/home`);
