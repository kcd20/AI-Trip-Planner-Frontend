import axios from 'axios';

import { TripItinerary, TripProfile } from '../types/TripItinerary';

const postGenerateTrip = async (
  profile: TripProfile,
  signal?: AbortSignal
): Promise<TripItinerary> => {
  const { data } = await axios.post<{ itinerary?: TripItinerary }>(
    `${import.meta.env.VITE_API_URL}/generate`,
    { profile },
    // generous timeout: the backend host can take a while to wake from idle
    { timeout: 90000, signal }
  );
  if (!Array.isArray(data?.itinerary?.days)) {
    throw new Error('The trip planner returned an unexpected response.');
  }
  return data.itinerary;
};

export default postGenerateTrip;
