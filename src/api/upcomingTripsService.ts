import { cachedGet } from './http';

const BASE_URL = process.env.REACT_APP_API_URL;

// Short TTL: seat availability changes, so don't hold this for long.
export const fetchUpcomingTrips = async (packageId: number) => {
  try {
    return await cachedGet<any>(
      `${BASE_URL}/api/v1/web/upcoming-trips/${packageId}`,
      60 * 1000,
    );
  } catch (error) {
    console.error('Error fetching upcoming trips:', error);
    throw error;
  }
};
