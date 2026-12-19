import { Dayjs } from 'dayjs';

/**
 * The trip wizard's answers. Choice answers are stored as the option's
 * value ('' when unanswered); buildTripProfile turns them into the profile.
 */
interface TravelFormInterface {
  destinations: string[];
  /** yes | no, asked once prefectures are picked */
  dayTrips?: string;
  /** DAY_TRIPS ids, up to 3 */
  dayTripPicks?: string[];
  lengthOfTrip: string;
  arrivalAirport?: string;
  departureAirport?: string;
  timeOfArrival?: Dayjs;
  timeOfDeparture?: Dayjs;
  /** '1'–'12', or 'unsure' */
  travelMonth?: string;
  /** early | mid | late | unsure */
  monthPart?: string;
  /** yes | no, asked only when the trip is around the season */
  cherryBlossom?: string;
  autumnLeaves?: string;
  groupType?: string;
  groupSize?: string;
  kidsAges?: string[];
  limitWalking?: string;
  interests?: string[];
  otherInterest?: string;
  pace?: string;
  diet?: string;
  allergies?: string;
  disney?: string;
  usj?: string;
  transport?: string;
  /** a RAIL_PASSES id */
  railPass?: string;
}

export default TravelFormInterface;
