/** shapes returned by the backend's POST /generate and stored with saved trips */

export interface TripProfile {
  destinations: string[];
  lengthOfTrip: number;
  arrivalAirport?: string;
  departureAirport?: string;
  /** wall-clock time, e.g. "10:30 am" */
  timeOfArrival?: string;
  timeOfDeparture?: string;
}

export type SlotPeriod = 'morning' | 'afternoon' | 'evening';

export interface TripItem {
  id: string;
  place: string;
  note: string;
  userAdded: boolean;
}

export interface TripSlot {
  /** e.g. "d1-morning" */
  id: string;
  period: SlotPeriod;
  area: string;
  items: TripItem[];
}

export interface TripDay {
  /** e.g. "d1" */
  id: string;
  dayNumber: number;
  prefecture: string;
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
