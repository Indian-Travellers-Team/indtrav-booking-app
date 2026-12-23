import { cachedGet } from './http';
import { PackageResponse } from '../types/packageTypes'; // Import the defined types

const API_URL = process.env.REACT_APP_API_URL + '/packages/api/packages/';

export const fetchPackages = async (): Promise<PackageResponse> => {
  try {
    return await cachedGet<PackageResponse>(API_URL);
  } catch (error) {
    console.error('Error fetching packages:', error);
    throw error; // Rethrow the error to handle it later in the calling function
  }
};
