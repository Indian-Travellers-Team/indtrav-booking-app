import { cachedGet } from './http';
import type { PackageType } from '../types/packageTypeTypes';

const BASE_URL = process.env.REACT_APP_API_URL;

export const fetchFeaturedPackages = async (
  type: string = 'featured',
): Promise<PackageType[]> => {
  try {
    return await cachedGet<PackageType[]>(
      `${BASE_URL}/api/v1/web/packages/type/${type}/`,
    );
  } catch (error) {
    console.error(`Error fetching ${type} packages:`, error);
    throw error;
  }
};
