import { cachedGet } from './http';
import type { PackageType } from '../types/packageTypeTypes';
import type { DurationId, PackagePage, SortId } from '../types/packageTypes';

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

export const PAGE_SIZE = 12;

export const fetchPackagePage = (
  type: string,
  {
    page,
    duration,
    sort,
  }: { page: number; duration: DurationId; sort: SortId },
) => {
  const query = new URLSearchParams({
    page: String(page),
    page_size: String(PAGE_SIZE),
    duration,
    sort,
  });
  return cachedGet<PackagePage>(
    `${BASE_URL}/api/v1/web/packages/type/${type}/?${query}`,
  );
};
