import TravelFormInterface from '../../types/TravelFormInterface';

import { getDayTrips } from './dayTrips';
import { MonthPart, NOT_SURE } from './options';
import {
  getAutumnLeavesDestinations,
  getCherryBlossomDestinations,
  TravelTime,
} from './seasons';

/**
 * Follow-up questions and when they apply. The wizard shows a question only
 * when its rule holds, and the profile includes its answer only then, so a
 * stale answer (e.g. kids' ages after switching to "Couple") is never sent.
 */

type Answers = Partial<TravelFormInterface>;

const MONTH_PARTS: MonthPart[] = ['early', 'mid', 'late'];

export const getTravelTime = ({
  travelMonth,
  monthPart,
}: Answers): TravelTime => {
  const month = Number(travelMonth);
  if (
    !travelMonth ||
    travelMonth === NOT_SURE ||
    !(month >= 1 && month <= 12)
  ) {
    return {};
  }
  return {
    month,
    part: MONTH_PARTS.includes(monthPart as MonthPart)
      ? (monthPart as MonthPart)
      : undefined,
  };
};

const hasInterest = (answers: Answers, interest: string) =>
  (answers.interests ?? []).includes(interest);

const hasDestination = (answers: Answers, ...prefectures: string[]) =>
  (answers.destinations ?? []).some((destination) =>
    prefectures.includes(destination)
  );

export const FOLLOW_UP_RULES = {
  monthPart: (answers: Answers) => getTravelTime(answers).month !== undefined,
  cherryBlossom: (answers: Answers) =>
    getCherryBlossomDestinations(
      answers.destinations ?? [],
      getTravelTime(answers)
    ).length > 0,
  autumnLeaves: (answers: Answers) =>
    getAutumnLeavesDestinations(
      answers.destinations ?? [],
      getTravelTime(answers)
    ).length > 0,
  groupSize: (answers: Answers) =>
    ['friends', 'family', 'older'].includes(answers.groupType ?? ''),
  kidsAges: (answers: Answers) => answers.groupType === 'family',
  limitWalking: (answers: Answers) => answers.groupType === 'older',
  otherInterest: (answers: Answers) => hasInterest(answers, 'other'),
  allergies: (answers: Answers) => answers.diet === 'allergies',
  disney: (answers: Answers) =>
    hasInterest(answers, 'themeParks') &&
    hasDestination(answers, 'Tokyo', 'Chiba'),
  usj: (answers: Answers) =>
    hasInterest(answers, 'themeParks') && hasDestination(answers, 'Osaka'),
  railPass: (answers: Answers) => answers.transport === 'pass',
  dayTrips: (answers: Answers) => (answers.destinations ?? []).length > 0,
  dayTripPicks: (answers: Answers) =>
    answers.dayTrips === 'yes' &&
    getDayTrips(answers.destinations ?? []).length > 0,
} satisfies Partial<Record<keyof TravelFormInterface, (a: Answers) => boolean>>;

export type FollowUpField = keyof typeof FOLLOW_UP_RULES;

export const isAsked = (field: FollowUpField, answers: Answers): boolean =>
  FOLLOW_UP_RULES[field](answers);
