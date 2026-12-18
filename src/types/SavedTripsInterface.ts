import { TripItinerary, TripProfile } from './TripItinerary';

interface SavedTripsInterface {
  createdOn: string;
  /** set when the trip was changed after saving, same format as createdOn */
  updatedOn?: string;
  id: string;
  destinations: string[];
  lengthOfTrip: string;
  arrivalAirport?: string;
  departureAirport?: string;
  timeOfArrival?: string;
  timeOfDeparture?: string;
  /** markdown, only on trips saved before itineraries were structured */
  tripDetails?: string;
  /** null on older markdown trips */
  profile?: TripProfile | null;
  itinerary?: TripItinerary | null;
}

export default SavedTripsInterface;
