import { TripItinerary, TripProfile } from './TripItinerary';

interface SavedTripsInterface {
  createdOn: string;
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
