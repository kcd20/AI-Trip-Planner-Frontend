import {
  FollowUpField,
  getTravelTime,
  isAsked,
} from '../../config/wizard/conditions';
import { DAY_TRIPS, getDayTrips } from '../../config/wizard/dayTrips';
import { getRailPass, RAIL_PASSES } from '../../config/wizard/railPasses';
import { TRAVEL_FORM_DEFAULT_VALUES } from '../../constants';
import TravelFormInterface from '../../types/TravelFormInterface';
import { TripProfile } from '../../types/TripItinerary';
import { formatTripTime, parseTripTime } from '../tripTime/tripTime';

const toBoolean = (answer: string | undefined): boolean | undefined => {
  if (answer === 'yes') {
    return true;
  }
  if (answer === 'no') {
    return false;
  }
  return undefined;
};

const fromBoolean = (answer: boolean | undefined): string => {
  if (answer === undefined) {
    return '';
  }
  return answer ? 'yes' : 'no';
};

const toText = (answer: string | undefined): string | undefined =>
  answer?.trim() || undefined;

const toList = <T extends string>(
  answer: string[] | undefined
): T[] | undefined => (answer?.length ? (answer as T[]) : undefined);

/** the form's values as the trip profile the backend expects */
const buildTripProfile = (values: TravelFormInterface): TripProfile => {
  // a follow-up's answer only counts while its question still applies
  const asked = (field: FollowUpField) => isAsked(field, values);
  const { month, part } = getTravelTime(values);

  const profile: TripProfile = {
    destinations: values.destinations,
    lengthOfTrip: Number(values.lengthOfTrip),
    arrivalAirport: values.arrivalAirport || undefined,
    departureAirport: values.departureAirport || undefined,
    timeOfArrival: formatTripTime(values.timeOfArrival),
    timeOfDeparture: formatTripTime(values.timeOfDeparture),
    travelMonth: month,
    monthPart: part,
    cherryBlossom: asked('cherryBlossom')
      ? toBoolean(values.cherryBlossom)
      : undefined,
    autumnLeaves: asked('autumnLeaves')
      ? toBoolean(values.autumnLeaves)
      : undefined,
    groupType: (values.groupType || undefined) as TripProfile['groupType'],
    groupSize:
      asked('groupSize') && values.groupSize
        ? Number(values.groupSize)
        : undefined,
    kidsAges: asked('kidsAges') ? toList(values.kidsAges) : undefined,
    limitWalking: asked('limitWalking')
      ? toBoolean(values.limitWalking)
      : undefined,
    interests: toList(values.interests),
    otherInterest: asked('otherInterest')
      ? toText(values.otherInterest)
      : undefined,
    pace: (values.pace || undefined) as TripProfile['pace'],
    diet: (values.diet || undefined) as TripProfile['diet'],
    allergies: asked('allergies') ? toText(values.allergies) : undefined,
    disney: asked('disney')
      ? ((values.disney || undefined) as TripProfile['disney'])
      : undefined,
    usj: asked('usj') ? toBoolean(values.usj) : undefined,
    transport: (values.transport || undefined) as TripProfile['transport'],
    railPass: asked('railPass')
      ? getRailPass(values.railPass)?.name
      : undefined,
    dayTrips: asked('dayTrips') ? toBoolean(values.dayTrips) : undefined,
    // only picks still offered for these prefectures, in the order offered
    dayTripPicks: asked('dayTripPicks')
      ? toList(
          getDayTrips(values.destinations)
            .filter((trip) => values.dayTripPicks?.includes(trip.id))
            .map((trip) => trip.name)
        )
      : undefined,
  };

  // leave unanswered questions out rather than sending undefined keys
  return Object.fromEntries(
    Object.entries(profile).filter(([, value]) => value !== undefined)
  ) as TripProfile;
};

/** a saved trip's profile back into form values, for editing */
export const profileToFormValues = (
  profile: TripProfile
): TravelFormInterface => ({
  ...TRAVEL_FORM_DEFAULT_VALUES,
  destinations: profile.destinations,
  lengthOfTrip: String(profile.lengthOfTrip),
  arrivalAirport: profile.arrivalAirport ?? '',
  departureAirport: profile.departureAirport ?? '',
  timeOfArrival: parseTripTime(profile.timeOfArrival),
  timeOfDeparture: parseTripTime(profile.timeOfDeparture),
  // trips saved before the wizard have no month: "not sure" keeps them valid
  travelMonth: profile.travelMonth ? String(profile.travelMonth) : 'unsure',
  monthPart: profile.monthPart ?? '',
  cherryBlossom: fromBoolean(profile.cherryBlossom),
  autumnLeaves: fromBoolean(profile.autumnLeaves),
  groupType: profile.groupType ?? '',
  groupSize: profile.groupSize ? String(profile.groupSize) : '',
  kidsAges: profile.kidsAges ?? [],
  limitWalking: fromBoolean(profile.limitWalking),
  interests: profile.interests ?? [],
  otherInterest: profile.otherInterest ?? '',
  pace: profile.pace ?? '',
  diet: profile.diet ?? '',
  allergies: profile.allergies ?? '',
  disney: profile.disney ?? '',
  usj: fromBoolean(profile.usj),
  transport: profile.transport ?? '',
  railPass:
    RAIL_PASSES.find((pass) => pass.name === profile.railPass)?.id ?? '',
  dayTrips: fromBoolean(profile.dayTrips),
  dayTripPicks: (profile.dayTripPicks ?? [])
    .map((name) => DAY_TRIPS.find((trip) => trip.name === name)?.id)
    .filter((id): id is string => !!id),
});

export default buildTripProfile;
