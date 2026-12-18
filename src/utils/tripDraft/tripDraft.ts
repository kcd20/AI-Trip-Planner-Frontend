import { TRAVEL_FORM_DEFAULT_VALUES } from '../../constants';
import TravelFormInterface from '../../types/TravelFormInterface';
import { formatTripTime, parseTripTime } from '../tripTime/tripTime';

/** the wizard's answers, kept in localStorage so a reload doesn't lose them */
export const TRIP_DRAFT_STORAGE_KEY = 'tripWizardDraft';

export const saveTripDraft = (values: Partial<TravelFormInterface>): void => {
  try {
    localStorage.setItem(
      TRIP_DRAFT_STORAGE_KEY,
      JSON.stringify({
        ...values,
        timeOfArrival: formatTripTime(values.timeOfArrival),
        timeOfDeparture: formatTripTime(values.timeOfDeparture),
      })
    );
  } catch {
    // storage full or blocked: the draft just isn't kept
  }
};

export const loadTripDraft = (): TravelFormInterface => {
  try {
    const stored = localStorage.getItem(TRIP_DRAFT_STORAGE_KEY);
    if (!stored) {
      return TRAVEL_FORM_DEFAULT_VALUES;
    }
    const draft = JSON.parse(stored);
    const merged = { ...TRAVEL_FORM_DEFAULT_VALUES };
    // keep only known answers of the right kind
    (Object.keys(merged) as (keyof TravelFormInterface)[]).forEach((key) => {
      const value = draft[key];
      const fallback = TRAVEL_FORM_DEFAULT_VALUES[key];
      if (Array.isArray(fallback)) {
        if (Array.isArray(value)) {
          Object.assign(merged, {
            [key]: value.filter((item) => typeof item === 'string'),
          });
        }
      } else if (typeof value === 'string') {
        Object.assign(merged, { [key]: value });
      }
    });
    return {
      ...merged,
      timeOfArrival: parseTripTime(draft.timeOfArrival ?? undefined),
      timeOfDeparture: parseTripTime(draft.timeOfDeparture ?? undefined),
    };
  } catch {
    return TRAVEL_FORM_DEFAULT_VALUES;
  }
};

export const clearTripDraft = (): void => {
  try {
    localStorage.removeItem(TRIP_DRAFT_STORAGE_KEY);
  } catch {
    // nothing to clear
  }
};
