/** shapes returned by the backend's POST /generate and stored with saved trips */

export interface TripProfile {
  destinations: string[];
  lengthOfTrip: number;
  arrivalAirport?: string;
  departureAirport?: string;
  /** wall-clock time, e.g. "10:30 am" */
  timeOfArrival?: string;
  timeOfDeparture?: string;
  /** 1–12; left out when the user isn't sure */
  travelMonth?: number;
  monthPart?: 'early' | 'mid' | 'late';
  /** asked only when the trip falls around the season */
  cherryBlossom?: boolean;
  autumnLeaves?: boolean;
  groupType?: 'solo' | 'couple' | 'friends' | 'family' | 'older';
  groupSize?: number;
  kidsAges?: ('under6' | '6to12' | 'teens')[];
  limitWalking?: boolean;
  /** up to 3, e.g. "food", "themeParks" */
  interests?: string[];
  otherInterest?: string;
  pace?: 'relaxed' | 'balanced' | 'packed';
  diet?: 'none' | 'vegetarian' | 'halal' | 'allergies';
  allergies?: string;
  disney?: 'disneyland' | 'disneysea' | 'both' | 'none';
  usj?: boolean;
  transport?: 'suggest' | 'pass' | 'ic';
  /** the pass's name, e.g. "JR Kansai Area Pass" */
  railPass?: string;
  /** whether to plan day trips outside the chosen prefectures */
  dayTrips?: boolean;
  /** day trips the user wants, by name, e.g. "Nara"; only with dayTrips */
  dayTripPicks?: string[];
}

export type SlotPeriod = 'morning' | 'afternoon' | 'evening';

export interface TripItem {
  id: string;
  place: string;
  note: string;
  /** nearest station and line, e.g. "Saga-Arashiyama (JR Sagano Line)" */
  station?: string;
  userAdded: boolean;
}

export interface TripSlot {
  /** e.g. "d1-morning" */
  id: string;
  period: SlotPeriod;
  area: string;
  /** how to get to this area, e.g. "From Kyoto Station, JR Sagano Line…" */
  travel?: string;
  items: TripItem[];
}

export interface TripDay {
  /** e.g. "d1" */
  id: string;
  dayNumber: number;
  /** where they stay that night */
  prefecture: string;
  /** set when the day is a day trip, e.g. "Nara" */
  dayTrip?: string;
  title: string;
  /** 1 to 3, in day order; arrival and departure days often have fewer */
  slots: TripSlot[];
}

export interface TripTip {
  title: string;
  text: string;
}

export interface TripItinerary {
  overview: string;
  days: TripDay[];
  tips: TripTip[];
}
