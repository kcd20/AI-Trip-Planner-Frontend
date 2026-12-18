import axios from 'axios';

import SavedTripsInterface from '../types/SavedTripsInterface';
import { TripItinerary, TripProfile } from '../types/TripItinerary';

export interface PutUpdateTripRequest {
  profile: TripProfile;
  itinerary: TripItinerary;
}

/** replaces a saved trip's answers and itinerary; only its owner can */
const putUpdateTrip = async (
  id: string,
  request: PutUpdateTripRequest,
  token: string | null
): Promise<SavedTripsInterface> => {
  const { data } = await axios.put<SavedTripsInterface>(
    `${import.meta.env.VITE_API_URL}/trip/${encodeURIComponent(id)}`,
    request,
    {
      timeout: 10000,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return data;
};

export default putUpdateTrip;
