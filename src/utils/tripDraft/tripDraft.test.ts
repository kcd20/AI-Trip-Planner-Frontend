import dayjs from 'dayjs';

import { TRAVEL_FORM_DEFAULT_VALUES } from '../../constants';
import { formatTripTime } from '../tripTime/tripTime';

import {
  clearTripDraft,
  loadTripDraft,
  saveTripDraft,
  TRIP_DRAFT_STORAGE_KEY,
} from './tripDraft';

describe('tripDraft', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts empty', () => {
    expect(loadTripDraft()).toStrictEqual(TRAVEL_FORM_DEFAULT_VALUES);
  });

  it('keeps answers, times included, across a reload', () => {
    saveTripDraft({
      ...TRAVEL_FORM_DEFAULT_VALUES,
      destinations: ['Nara'],
      interests: ['history'],
      timeOfArrival: dayjs('2026-01-01T14:00:00'),
    });

    const draft = loadTripDraft();
    expect(draft).toMatchObject({
      destinations: ['Nara'],
      interests: ['history'],
    });
    expect(formatTripTime(draft.timeOfArrival)).toBe('02:00 pm');
  });

  it('ignores a broken or unexpected draft', () => {
    localStorage.setItem(TRIP_DRAFT_STORAGE_KEY, '{not json');
    expect(loadTripDraft()).toStrictEqual(TRAVEL_FORM_DEFAULT_VALUES);

    localStorage.setItem(
      TRIP_DRAFT_STORAGE_KEY,
      JSON.stringify({ destinations: 'Tokyo', lengthOfTrip: 3, hacked: 'x' })
    );
    expect(loadTripDraft()).toStrictEqual(TRAVEL_FORM_DEFAULT_VALUES);
  });

  it('can be cleared', () => {
    saveTripDraft({ destinations: ['Nara'] });
    clearTripDraft();
    expect(loadTripDraft()).toStrictEqual(TRAVEL_FORM_DEFAULT_VALUES);
  });
});
