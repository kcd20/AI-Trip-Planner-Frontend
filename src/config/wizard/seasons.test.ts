import {
  getAutumnLeavesDestinations,
  getCherryBlossomDestinations,
  getSeasonNotices,
} from './seasons';

describe('seasons', () => {
  it('matches cherry blossoms by region and part of the month', () => {
    const destinations = ['Tokyo', 'Aomori', 'Hokkaido', 'Okinawa'];

    expect(
      getCherryBlossomDestinations(destinations, { month: 3, part: 'late' })
    ).toEqual(['Tokyo']);
    expect(
      getCherryBlossomDestinations(destinations, { month: 4, part: 'late' })
    ).toEqual(['Aomori', 'Hokkaido']);
    expect(
      getCherryBlossomDestinations(destinations, { month: 2, part: 'early' })
    ).toEqual(['Okinawa']);
  });

  it('treats an unsure part of the month as any part of it', () => {
    expect(getCherryBlossomDestinations(['Kyoto'], { month: 4 })).toEqual([
      'Kyoto',
    ]);
  });

  it('asks nothing when the month is not decided', () => {
    expect(getCherryBlossomDestinations(['Kyoto'], {})).toEqual([]);
    expect(getSeasonNotices(['Kyoto'], {})).toEqual([]);
  });

  it('has no autumn leaves in Okinawa', () => {
    expect(
      getAutumnLeavesDestinations(['Okinawa', 'Kyoto'], {
        month: 11,
        part: 'late',
      })
    ).toEqual(['Kyoto']);
  });

  it('warns about holidays and weather', () => {
    const ids = (month: number, part?: 'early' | 'mid' | 'late') =>
      getSeasonNotices(['Tokyo'], { month, part }).map(({ id }) => id);

    expect(ids(1, 'early')).toEqual(['newYear']);
    expect(ids(5, 'early')).toEqual(['goldenWeek']);
    expect(ids(8, 'mid')).toEqual(['obon', 'typhoons']);
    expect(ids(6)).toEqual(['rainySeason']);
    expect(ids(10, 'mid')).toEqual([]);
    // no rainy season in Hokkaido
    expect(getSeasonNotices(['Hokkaido'], { month: 6 })).toEqual([]);
  });
});
