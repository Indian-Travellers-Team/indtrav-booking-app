// src/api/packageDetailService.ts
import { cachedGet } from './http';
import { PackageDetail } from '../types/packageDetailTypes';
import type { Package } from '../types/packageTypes';

const BASE_URL = process.env.REACT_APP_API_URL;

export const fetchPackageDetail = (slug: string): Promise<PackageDetail> =>
  cachedGet<PackageDetail>(`${BASE_URL}/api/v1/web/packages/${slug}`);

export const fetchRelatedPackages = (slug: string): Promise<Package[]> =>
  cachedGet<Package[]>(`${BASE_URL}/api/v1/web/packages/${slug}/related/`);
