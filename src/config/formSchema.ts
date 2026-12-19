import dayjs, { Dayjs } from 'dayjs';
import isNaN from 'lodash/isNaN';
import { z } from 'zod/v4';

const zodDay = z.custom<Dayjs>((val) => val instanceof dayjs, 'Invalid date');
// Please enter the length of your trip.
export const travelFormSchema = z.object({
  // destinations
  destinations: z
    .array(z.string())
    .min(1, 'Please select at least 1 prefecture.'),

  // lengthOfTrip
  lengthOfTrip: z
    .string()
    .nonempty('Length of trip cannot be empty.')
    .refine((val) => !isNaN(Number(val)), 'Please enter a valid number.')
    .refine(
      (val) => Number.isInteger(Number(val)),
      'Please enter a whole number of days.'
    )
    .refine(
      (val) => Number(val) <= 31,
      'Please enter a number that is 31 or less'
    )
    .refine((val) => Number(val) > 0, 'Please enter only positive numbers.'),

  // arrivalAirport
  arrivalAirport: z.string().optional(),

  // departureAirport
  departureAirport: z.string().optional(),

  // timeOfArrival
  timeOfArrival: zodDay.optional(),

  // timeOfDeparture
  timeOfDeparture: zodDay.optional(),

  // wizard: when
  travelMonth: z
    .string()
    .optional()
    .refine((val) => !!val, 'Pick a month, or Not sure yet.'),
  monthPart: z.string().optional(),
  cherryBlossom: z.string().optional(),
  autumnLeaves: z.string().optional(),

  // wizard: who
  groupType: z.string().optional(),
  groupSize: z
    .string()
    .optional()
    .refine(
      (val) => !val || (Number.isInteger(Number(val)) && Number(val) > 0),
      'Please enter a whole number.'
    )
    .refine((val) => !val || Number(val) <= 50, 'Please enter 50 or fewer.'),
  kidsAges: z.array(z.string()).optional(),
  limitWalking: z.string().optional(),

  // wizard: interests & pace
  interests: z.array(z.string()).max(3, 'Pick up to 3.').optional(),
  otherInterest: z
    .string()
    .max(100, 'Keep it under 100 characters.')
    .optional(),
  pace: z.string().optional(),
  diet: z.string().optional(),
  allergies: z.string().max(200, 'Keep it under 200 characters.').optional(),
  disney: z.string().optional(),
  usj: z.string().optional(),

  // wizard: getting around
  transport: z.string().optional(),
  railPass: z.string().optional(),

  // wizard: day trips, asked with the prefectures
  dayTrips: z.string().optional(),
  dayTripPicks: z.array(z.string()).max(3, 'Pick up to 3.').optional(),
});

export type TravelForm = z.infer<typeof travelFormSchema>;
