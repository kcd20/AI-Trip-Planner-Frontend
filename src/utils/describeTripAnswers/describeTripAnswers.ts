import { getTravelTime, isAsked } from '../../config/wizard/conditions';
import { getDayTrip } from '../../config/wizard/dayTrips';
import {
  DIET_OPTIONS,
  DISNEY_OPTIONS,
  getOptionLabel,
  GROUP_TYPE_OPTIONS,
  INTEREST_OPTIONS,
  KIDS_AGE_OPTIONS,
  MONTH_NAMES,
  PACE_OPTIONS,
  TRANSPORT_OPTIONS,
} from '../../config/wizard/options';
import { getRailPass } from '../../config/wizard/railPasses';
import TravelFormInterface from '../../types/TravelFormInterface';
import getAirportShortName from '../getAirportCode/getAirportShortName';
import { formatTripTime } from '../tripTime/tripTime';

/** one-line descriptions of the wizard's answers, for review and summaries */

type Answers = Partial<TravelFormInterface>;

const join = (parts: (string | false | undefined)[]): string | undefined => {
  const text = parts.filter(Boolean).join(' · ');
  return text || undefined;
};

const capitalise = (text: string) => text[0].toUpperCase() + text.slice(1);

/** e.g. "Mid April", "April", or undefined when the month isn't decided */
export const describeMonth = (answers: Answers): string | undefined => {
  const { month, part } = getTravelTime(answers);
  if (!month) {
    return undefined;
  }
  const name = MONTH_NAMES[month - 1];
  return part ? `${capitalise(part)} ${name}` : name;
};

export const describeDays = (lengthOfTrip: string | undefined): string =>
  `${lengthOfTrip} ${lengthOfTrip === '1' ? 'day' : 'days'}`;

export const describeWhen = (answers: Answers): string | undefined =>
  join([
    describeMonth(answers) ?? 'Month not decided',
    !!answers.lengthOfTrip && describeDays(answers.lengthOfTrip),
    isAsked('cherryBlossom', answers) &&
      answers.cherryBlossom === 'yes' &&
      'Cherry blossoms',
    isAsked('autumnLeaves', answers) &&
      answers.autumnLeaves === 'yes' &&
      'Autumn leaves',
  ]);

export const describeWho = (answers: Answers): string | undefined => {
  const group = getOptionLabel(GROUP_TYPE_OPTIONS, answers.groupType);
  if (!group) {
    return undefined;
  }
  const kids = isAsked('kidsAges', answers)
    ? (answers.kidsAges ?? [])
        .map((age) => getOptionLabel(KIDS_AGE_OPTIONS, age))
        .join(', ')
    : '';
  return join([
    isAsked('groupSize', answers) && answers.groupSize
      ? `${group} (${answers.groupSize})`
      : group,
    !!kids && `Kids: ${kids}`,
    isAsked('limitWalking', answers) &&
      answers.limitWalking === 'yes' &&
      'Less walking',
  ]);
};

export const describeInterestList = (answers: Answers): string[] =>
  (answers.interests ?? []).map((interest) =>
    interest === 'other' &&
    isAsked('otherInterest', answers) &&
    answers.otherInterest?.trim()
      ? answers.otherInterest.trim()
      : (getOptionLabel(INTEREST_OPTIONS, interest) ?? interest)
  );

export const describeInterests = (answers: Answers): string | undefined => {
  const pace = getOptionLabel(PACE_OPTIONS, answers.pace);
  const diet =
    answers.diet === 'allergies' && answers.allergies?.trim()
      ? `Allergies: ${answers.allergies.trim()}`
      : getOptionLabel(DIET_OPTIONS, answers.diet);
  const disney = isAsked('disney', answers)
    ? getOptionLabel(DISNEY_OPTIONS, answers.disney)
    : undefined;
  return join([
    describeInterestList(answers).join(', '),
    !!pace && `${pace} pace`,
    answers.diet !== 'none' && diet,
    !!disney && disney !== 'Neither' && `Disney: ${disney}`,
    isAsked('usj', answers) && answers.usj === 'yes' && 'Universal Studios',
  ]);
};

/** e.g. "Tokyo, Kyoto · Day trips: Nara, Kamakura" */
export const describeWhere = (answers: Answers): string | undefined => {
  let dayTrips: string | undefined;
  if (isAsked('dayTrips', answers) && answers.dayTrips === 'no') {
    dayTrips = 'No day trips';
  } else if (isAsked('dayTrips', answers) && answers.dayTrips === 'yes') {
    const picks = isAsked('dayTripPicks', answers)
      ? (answers.dayTripPicks ?? [])
          .map((id) => getDayTrip(id)?.name)
          .filter(Boolean)
      : [];
    dayTrips = picks.length ? `Day trips: ${picks.join(', ')}` : 'Day trips';
  }
  return join([answers.destinations?.join(', '), dayTrips]);
};

export const describeTransport = (answers: Answers): string | undefined => {
  if (answers.transport === 'pass') {
    const pass = getRailPass(answers.railPass);
    return pass ? `Rail pass: ${pass.name}` : 'Rail pass';
  }
  return getOptionLabel(TRANSPORT_OPTIONS, answers.transport);
};

const describeFlight = (
  direction: string,
  airport: string | undefined,
  time: Answers['timeOfArrival']
) => {
  const parts = [
    airport && getAirportShortName(airport),
    formatTripTime(time),
  ].filter(Boolean);
  return parts.length ? `${direction} ${parts.join(' ')}` : undefined;
};

export const describeFlights = (answers: Answers): string | undefined =>
  join([
    describeFlight('Arrive', answers.arrivalAirport, answers.timeOfArrival),
    describeFlight('Depart', answers.departureAirport, answers.timeOfDeparture),
  ]);

/** e.g. "1 traveller", "4 travellers", or undefined when the number isn't known */
export const describeTravellers = (answers: Answers): string | undefined => {
  const fixedSizes: Record<string, number> = { solo: 1, couple: 2 };
  const count =
    fixedSizes[answers.groupType ?? ''] ??
    (isAsked('groupSize', answers) ? Number(answers.groupSize) : 0);
  if (!count) {
    return undefined;
  }
  return `${count} ${count === 1 ? 'traveller' : 'travellers'}`;
};

/** a few words about the trip beyond places and days, e.g. for the summary card */
export const describeTripStyle = (answers: Answers): string[] =>
  [
    describeMonth(answers),
    getOptionLabel(GROUP_TYPE_OPTIONS, answers.groupType),
    describeInterestList(answers).join(', ') || undefined,
  ].filter((part): part is string => !!part);
