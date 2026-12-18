import { TripItinerary } from '../../types/TripItinerary';

import {
  addItem,
  getFullPeriods,
  moveItem,
  moveItemToPeriod,
  removeItem,
  replaceDay,
  updateItem,
} from './editItinerary';

const item = (id: string) => ({
  id,
  place: `Place ${id}`,
  note: `Note ${id}`,
  userAdded: false,
});

const ITINERARY: TripItinerary = {
  overview: 'Overview',
  days: [
    {
      id: 'd1',
      dayNumber: 1,
      prefecture: 'Tokyo',
      title: 'Day one',
      slots: [
        {
          id: 'd1-morning',
          period: 'morning',
          area: 'Ueno',
          items: [item('a'), item('b')],
        },
        {
          id: 'd1-evening',
          period: 'evening',
          area: 'Shibuya',
          items: [item('c')],
        },
      ],
    },
    {
      id: 'd2',
      dayNumber: 2,
      prefecture: 'Tokyo',
      title: 'Day two',
      slots: [
        {
          id: 'd2-morning',
          period: 'morning',
          area: 'Ginza',
          items: [item('d')],
        },
      ],
    },
  ],
  tips: [],
};

const placesOf = (itinerary: TripItinerary, dayIndex = 0) =>
  itinerary.days[dayIndex].slots.map(
    (slot) => `${slot.period}:${slot.items.map(({ id }) => id).join(',')}`
  );

describe('editItinerary', () => {
  it('updates an item, trimming what was typed', () => {
    const edited = updateItem(ITINERARY, 'd1', 'b', {
      place: '  Ueno Zoo ',
      note: ' Pandas ',
    });

    expect(edited.days[0].slots[0].items[1]).toEqual({
      id: 'b',
      place: 'Ueno Zoo',
      note: 'Pandas',
      userAdded: false,
    });
    // the original is untouched
    expect(ITINERARY.days[0].slots[0].items[1].place).toBe('Place b');
  });

  it('removes an item, and the slot once it is empty', () => {
    expect(placesOf(removeItem(ITINERARY, 'd1', 'a'))).toEqual([
      'morning:b',
      'evening:c',
    ]);
    expect(placesOf(removeItem(ITINERARY, 'd1', 'c'))).toEqual(['morning:a,b']);
  });

  it('adds a place of your own, making the slot in day order if needed', () => {
    const edited = addItem(ITINERARY, 'd1', 'afternoon', {
      place: 'Ameyoko',
      note: '',
    });

    expect(placesOf(edited).map((slot) => slot.split(':')[0])).toEqual([
      'morning',
      'afternoon',
      'evening',
    ]);
    expect(edited.days[0].slots[1]).toMatchObject({
      id: 'd1-afternoon',
      area: '',
      items: [{ place: 'Ameyoko', note: '', userAdded: true }],
    });
    expect(edited.days[0].slots[1].items[0].id).toEqual(expect.any(String));
  });

  it('moves an item up or down within its part of the day', () => {
    expect(placesOf(moveItem(ITINERARY, 'd1', 'b', -1))).toEqual([
      'morning:b,a',
      'evening:c',
    ]);
    // already first: nothing changes
    expect(placesOf(moveItem(ITINERARY, 'd1', 'a', -1))).toEqual(
      placesOf(ITINERARY)
    );
  });

  it('moves an item to another part of the day', () => {
    expect(placesOf(moveItemToPeriod(ITINERARY, 'd1', 'a', 'evening'))).toEqual(
      ['morning:b', 'evening:c,a']
    );
    expect(
      placesOf(moveItemToPeriod(ITINERARY, 'd1', 'c', 'afternoon'))
    ).toEqual(['morning:a,b', 'afternoon:c']);
  });

  it('leaves other days alone', () => {
    const edited = removeItem(ITINERARY, 'd1', 'a');
    expect(edited.days[1]).toBe(ITINERARY.days[1]);
  });

  it('finds the times of day that have no room left', () => {
    expect(
      getFullPeriods([
        {
          id: 's1',
          period: 'morning',
          area: '',
          items: ['a', 'b', 'c', 'd'].map(item),
        },
        { id: 's2', period: 'evening', area: '', items: [item('e')] },
      ])
    ).toEqual(['morning']);
  });

  it('replaces a day by its id and leaves the others alone', () => {
    const newDay = { ...ITINERARY.days[0], title: 'New plan', slots: [] };
    const result = replaceDay(ITINERARY, newDay);
    expect(result.days[0]).toBe(newDay);
    expect(result.days.slice(1)).toEqual(ITINERARY.days.slice(1));
    expect(ITINERARY.days[0].title).toBe('Day one');
  });
});
