import TravelFormInterface from '../../types/TravelFormInterface';
import { TripProfile } from '../../types/TripItinerary';
import { formatTripTime } from '../tripTime/tripTime';

/** the form's values as the trip profile the backend expects */
const buildTripProfile = ({
  destinations,
  lengthOfTrip,
  arrivalAirport,
  departureAirport,
  timeOfArrival,
  timeOfDeparture,
}: TravelFormInterface): TripProfile => ({
  destinations,
  lengthOfTrip: Number(lengthOfTrip),
  arrivalAirport: arrivalAirport || undefined,
  departureAirport: departureAirport || undefined,
  timeOfArrival: formatTripTime(timeOfArrival),
  timeOfDeparture: formatTripTime(timeOfDeparture),
});

export default buildTripProfile;
