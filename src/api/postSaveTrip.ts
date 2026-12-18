import axios from 'axios';

import { TripItinerary, TripProfile } from '../types/TripItinerary';

/** a structured trip, as /generate returned it */
interface SaveStructuredTripRequest {
  profile: TripProfile;
  itinerary: TripItinerary;
}

/** an older markdown trip, opened from the saved list */
interface SaveMarkdownTripRequest {
  destinations: string[];
  lengthOfTrip: string;
  arrivalAirport?: string;
  departureAirport?: string;
  timeOfArrival?: string;
  timeOfDeparture?: string;
  tripDetails: string;
}

export type postSaveTripReqInterface =
  | SaveStructuredTripRequest
  | SaveMarkdownTripRequest;

const postSaveTrip = async (
  postSaveTripReq: postSaveTripReqInterface,
  token: string | null
): Promise<string> => {
  const { data } = await axios.post(
    `${import.meta.env.VITE_API_URL}/trip/create`,
    postSaveTripReq,
    {
      timeout: 10000,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return data;
};

export default postSaveTrip;
