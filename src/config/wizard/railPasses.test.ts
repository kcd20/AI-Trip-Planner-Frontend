import { getRankedRailPasses } from './railPasses';

describe('getRankedRailPasses', () => {
  it('puts the passes covering the most destinations first, regional before nationwide', () => {
    const passes = getRankedRailPasses(['Osaka', 'Kyoto', 'Hiroshima']);

    expect(passes.slice(0, 3).map(({ id }) => id)).toEqual([
      'kansai-hiroshima',
      'sanyo-sanin',
      'jr-pass',
    ]);
    expect(passes.find(({ id }) => id === 'kansai-area')).toMatchObject({
      covered: ['Osaka', 'Kyoto'],
      notCovered: ['Hiroshima'],
    });
  });

  it('leaves out passes that reach none of the destinations', () => {
    expect(getRankedRailPasses(['Okinawa']).map(({ id }) => id)).toEqual([
      'jr-pass',
    ]);
    expect(getRankedRailPasses([])).toEqual([]);
  });
});
