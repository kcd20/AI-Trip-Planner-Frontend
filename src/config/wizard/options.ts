/** choices offered by the trip wizard; `value` is what the form stores */

export interface ChoiceOption<T extends string = string> {
  value: T;
  label: string;
  hint?: string;
}

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const NOT_SURE = 'unsure';

export const MONTH_OPTIONS: ChoiceOption[] = [
  ...MONTH_NAMES.map((name, index) => ({
    value: String(index + 1),
    label: name.slice(0, 3),
  })),
  { value: NOT_SURE, label: 'Not sure yet' },
];

export type MonthPart = 'early' | 'mid' | 'late';

export const MONTH_PART_OPTIONS: ChoiceOption[] = [
  { value: 'early', label: 'Early', hint: '1st–10th' },
  { value: 'mid', label: 'Mid', hint: '11th–20th' },
  { value: 'late', label: 'Late', hint: '21st–end' },
  { value: NOT_SURE, label: 'Not sure' },
];

export type GroupType = 'solo' | 'couple' | 'friends' | 'family' | 'older';

export const GROUP_TYPE_OPTIONS: ChoiceOption<GroupType>[] = [
  { value: 'solo', label: 'Solo' },
  { value: 'couple', label: 'Couple' },
  { value: 'friends', label: 'Friends' },
  { value: 'family', label: 'Family with kids' },
  { value: 'older', label: 'With older travellers' },
];

export type KidsAge = 'under6' | '6to12' | 'teens';

export const KIDS_AGE_OPTIONS: ChoiceOption<KidsAge>[] = [
  { value: 'under6', label: 'Under 6' },
  { value: '6to12', label: '6–12' },
  { value: 'teens', label: 'Teens' },
];

export const YES_NO_OPTIONS: ChoiceOption<'yes' | 'no'>[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];

export const DAY_TRIP_OPTIONS: ChoiceOption<'yes' | 'no'>[] = [
  { value: 'yes', label: 'Yes, plan some' },
  { value: 'no', label: 'No, stay put' },
];

export type Interest =
  | 'food'
  | 'history'
  | 'nature'
  | 'shopping'
  | 'popCulture'
  | 'onsen'
  | 'art'
  | 'nightlife'
  | 'themeParks'
  | 'other';

export const MAX_INTERESTS = 3;

export const INTEREST_OPTIONS: ChoiceOption<Interest>[] = [
  { value: 'food', label: 'Food' },
  { value: 'history', label: 'Temples & history' },
  { value: 'nature', label: 'Nature & scenery' },
  { value: 'shopping', label: 'Shopping' },
  { value: 'popCulture', label: 'Anime & pop culture' },
  { value: 'onsen', label: 'Onsen' },
  { value: 'art', label: 'Art & museums' },
  { value: 'nightlife', label: 'Nightlife' },
  { value: 'themeParks', label: 'Theme parks' },
  { value: 'other', label: 'Something else' },
];

export type Pace = 'relaxed' | 'balanced' | 'packed';

export const PACE_OPTIONS: ChoiceOption<Pace>[] = [
  { value: 'relaxed', label: 'Relaxed', hint: '1–2 things a day' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'packed', label: 'Packed', hint: 'See as much as possible' },
];

export type Diet = 'none' | 'vegetarian' | 'halal' | 'allergies';

export const DIET_OPTIONS: ChoiceOption<Diet>[] = [
  { value: 'none', label: 'No restrictions' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'halal', label: 'Halal' },
  { value: 'allergies', label: 'Allergies' },
];

export type DisneyPark = 'disneyland' | 'disneysea' | 'both' | 'none';

export const DISNEY_OPTIONS: ChoiceOption<DisneyPark>[] = [
  { value: 'disneyland', label: 'Disneyland' },
  { value: 'disneysea', label: 'DisneySea' },
  { value: 'both', label: 'Both' },
  { value: 'none', label: 'Neither' },
];

export type Transport = 'suggest' | 'pass' | 'ic';

export const TRANSPORT_OPTIONS: ChoiceOption<Transport>[] = [
  {
    value: 'suggest',
    label: 'Suggest for me',
    hint: 'Get advice based on the route',
  },
  { value: 'pass', label: 'Rail pass', hint: 'Pick a pass below' },
  {
    value: 'ic',
    label: 'IC card',
    hint: 'Pay as you go with Suica, ICOCA etc.',
  },
];

/** the label of a stored value, for summaries */
export const getOptionLabel = (
  options: ChoiceOption[],
  value: string | undefined
): string | undefined =>
  options.find((option) => option.value === value)?.label;
