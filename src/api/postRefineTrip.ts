import axios from 'axios';

import {
  SlotPeriod,
  TripDay,
  TripItinerary,
  TripProfile,
} from '../types/TripItinerary';

export interface RefineTripRequest {
  profile: TripProfile;
  itinerary: TripItinerary;
  dayId: string;
  /** one part of the day; the whole day when left out */
  period?: SlotPeriod;
  /** what to change; a different suggestion when left out */
  request?: string;
}

/** asks the AI to rework one day, or one part of it, keeping the user's own places */
const postRefineTrip = async (
  refineRequest: RefineTripRequest,
  signal?: AbortSignal
): Promise<TripDay> => {
  const { data } = await axios.post<{ day?: TripDay }>(
    `${import.meta.env.VITE_API_URL}/generate/refine`,
    refineRequest,
    // generous timeout: the backend host can take a while to wake from idle
    { timeout: 90000, signal }
  );
  if (!Array.isArray(data?.day?.slots)) {
    throw new Error('The trip planner returned an unexpected response.');
  }
  return data.day;
};

export default postRefineTrip;
