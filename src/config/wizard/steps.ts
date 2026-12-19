import TravelFormInterface from '../../types/TravelFormInterface';

export type WizardStepId =
  | 'where'
  | 'when'
  | 'who'
  | 'interests'
  | 'transport'
  | 'flights'
  | 'review';

export interface WizardStep {
  id: WizardStepId;
  /** short, for the stepper */
  label: string;
  title: string;
  hint?: string;
  /** optional steps can be skipped, which clears their answers */
  optional: boolean;
  fields: (keyof TravelFormInterface)[];
}

export const WIZARD_STEPS: WizardStep[] = [
  {
    id: 'where',
    label: 'Where',
    title: 'Where do you want to go?',
    hint: 'Pick one or more prefectures.',
    optional: false,
    fields: ['destinations', 'dayTrips', 'dayTripPicks'],
  },
  {
    id: 'when',
    label: 'When',
    title: 'When are you going?',
    hint: 'A rough idea is enough. It helps with seasons and crowds.',
    optional: false,
    fields: [
      'travelMonth',
      'monthPart',
      'lengthOfTrip',
      'cherryBlossom',
      'autumnLeaves',
    ],
  },
  {
    id: 'who',
    label: 'Who',
    title: 'Who’s going?',
    optional: true,
    fields: ['groupType', 'groupSize', 'kidsAges', 'limitWalking'],
  },
  {
    id: 'interests',
    label: 'Interests',
    title: 'What are you into?',
    optional: true,
    fields: [
      'interests',
      'otherInterest',
      'pace',
      'diet',
      'allergies',
      'disney',
      'usj',
    ],
  },
  {
    id: 'transport',
    label: 'Getting around',
    title: 'How will you get around?',
    optional: true,
    fields: ['transport', 'railPass'],
  },
  {
    id: 'flights',
    label: 'Flights',
    title: 'Booked your flights?',
    hint: 'Leave blank if you haven’t booked yet.',
    optional: true,
    fields: [
      'arrivalAirport',
      'timeOfArrival',
      'departureAirport',
      'timeOfDeparture',
    ],
  },
  {
    id: 'review',
    label: 'Review',
    title: 'Check your trip',
    hint: 'Change anything, then generate your itinerary.',
    optional: false,
    fields: [],
  },
];

export const REVIEW_STEP_INDEX = WIZARD_STEPS.length - 1;

/** the first step with one of the given fields, e.g. the first with an error */
export const findStepIndex = (fields: string[]): number =>
  WIZARD_STEPS.findIndex((step) =>
    step.fields.some((field) => fields.includes(field))
  );
