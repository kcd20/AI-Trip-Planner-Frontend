import { MonthPart } from './options';
import { getPrefectureRegion, Region } from './regions';

/**
 * Rough seasonal windows in Japan. They move a week or two from year to
 * year, so everything shown to the user says "around".
 */

/** e.g. "3-mid": the middle third of March */
type Period = `${number}-${MonthPart}`;

export interface TravelTime {
  /** 1–12, or undefined when the user isn't sure */
  month?: number;
  part?: MonthPart;
}

const PARTS: MonthPart[] = ['early', 'mid', 'late'];

const span = (from: Period, to: Period): Period[] => {
  const toIndex = (period: Period) => {
    const [month, part] = period.split('-') as [string, MonthPart];
    return (Number(month) - 1) * 3 + PARTS.indexOf(part);
  };
  const periods: Period[] = [];
  for (let index = toIndex(from); index <= toIndex(to); index += 1) {
    periods.push(`${Math.floor(index / 3) + 1}-${PARTS[index % 3]}`);
  }
  return periods;
};

const MAINLAND: Region[] = [
  'kanto',
  'chubu',
  'kansai',
  'chugoku',
  'shikoku',
  'kyushu',
];

const forRegions = (regions: Region[], periods: Period[]) =>
  Object.fromEntries(regions.map((region) => [region, periods]));

const CHERRY_BLOSSOM: Partial<Record<Region, Period[]>> = {
  okinawa: span('1-late', '2-mid'),
  ...forRegions(MAINLAND, span('3-mid', '4-early')),
  tohoku: span('4-mid', '4-late'),
  hokkaido: span('4-late', '5-mid'),
};

const AUTUMN_LEAVES: Partial<Record<Region, Period[]>> = {
  hokkaido: span('10-early', '10-late'),
  tohoku: span('10-mid', '11-early'),
  ...forRegions(MAINLAND, span('11-mid', '12-early')),
};

const RAINY_SEASON: Partial<Record<Region, Period[]>> = {
  okinawa: span('5-mid', '6-mid'),
  ...forRegions([...MAINLAND, 'tohoku'], span('6-early', '7-mid')),
};

const TYPHOONS: Partial<Record<Region, Period[]>> = forRegions(
  [...MAINLAND, 'okinawa', 'tohoku'],
  span('8-early', '9-late')
);

const getTravelPeriods = ({ month, part }: TravelTime): Period[] => {
  if (!month) {
    return [];
  }
  return (part ? [part] : PARTS).map((p): Period => `${month}-${p}`);
};

const overlaps = (a: Period[], b: Period[] = []) =>
  a.some((period) => b.includes(period));

/** the destinations whose season window overlaps the trip */
const getMatchingDestinations = (
  windows: Partial<Record<Region, Period[]>>,
  destinations: string[],
  time: TravelTime
): string[] => {
  const periods = getTravelPeriods(time);
  return destinations.filter((destination) => {
    const region = getPrefectureRegion(destination);
    return region !== undefined && overlaps(periods, windows[region]);
  });
};

export const getCherryBlossomDestinations = (
  destinations: string[],
  time: TravelTime
): string[] => getMatchingDestinations(CHERRY_BLOSSOM, destinations, time);

export const getAutumnLeavesDestinations = (
  destinations: string[],
  time: TravelTime
): string[] => getMatchingDestinations(AUTUMN_LEAVES, destinations, time);

export interface SeasonNotice {
  id: string;
  text: string;
}

const NATIONWIDE_NOTICES: { id: string; periods: Period[]; text: string }[] = [
  {
    id: 'newYear',
    periods: ['12-late', '1-early'],
    text: 'Around New Year (about Dec 29 – Jan 3) many shops, restaurants and museums close, and trains are busy.',
  },
  {
    id: 'goldenWeek',
    periods: ['4-late', '5-early'],
    text: 'Golden Week (around Apr 29 – May 5) is a national holiday week: popular spots and trains get crowded, so book ahead.',
  },
  {
    id: 'obon',
    periods: ['8-mid'],
    text: 'Obon (around mid-August) is a busy holiday: trains and flights fill up and some small shops close.',
  },
];

/** heads-ups for the trip's timing, for the When step */
export const getSeasonNotices = (
  destinations: string[],
  time: TravelTime
): SeasonNotice[] => {
  const periods = getTravelPeriods(time);
  const notices = NATIONWIDE_NOTICES.filter((notice) =>
    overlaps(periods, notice.periods)
  ).map(({ id, text }) => ({ id, text }));

  if (getMatchingDestinations(RAINY_SEASON, destinations, time).length) {
    notices.push({
      id: 'rainySeason',
      text: 'This is around the rainy season, so expect some wet days. Indoor options help.',
    });
  }
  if (getMatchingDestinations(TYPHOONS, destinations, time).length) {
    notices.push({
      id: 'typhoons',
      text: 'Typhoons are most likely around August and September. A spare day helps if one hits.',
    });
  }
  return notices;
};
