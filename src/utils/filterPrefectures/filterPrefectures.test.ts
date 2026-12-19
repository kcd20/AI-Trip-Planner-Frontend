import { describe, expect, it } from 'vitest';

import filterPrefectures from './filterPrefectures';

const names = (groups: ReturnType<typeof filterPrefectures>) =>
  groups.flatMap(({ prefectures }) => prefectures);

describe('filterPrefectures', () => {
  it('lists all 47 by region, north to south, with no filters', () => {
    const groups = filterPrefectures('', []);
    expect(names(groups)).toHaveLength(47);
    expect(groups.map(({ label }) => label)).toEqual([
      'Hokkaido',
      'Tohoku',
      'Kanto',
      'Chubu',
      'Kansai',
      'Chugoku',
      'Shikoku',
      'Kyushu',
      'Okinawa',
    ]);
  });

  it('searches names, descriptions and sights, ignoring case', () => {
    expect(names(filterPrefectures('kyoto', []))).toContain('Kyoto');
    // a sight, not a name
    expect(names(filterPrefectures('snow monkeys', []))).toEqual(['Nagano']);
    expect(names(filterPrefectures('FUSHIMI', []))).toEqual(['Kyoto']);
  });

  it('keeps only prefectures good for every chosen interest', () => {
    const matches = names(filterPrefectures('', ['onsen', 'food']));
    expect(matches).toContain('Hokkaido');
    expect(matches).toContain('Oita');
    expect(matches).not.toContain('Kyoto');
  });

  it('leaves out regions with no matches', () => {
    expect(filterPrefectures('sand dunes', [])).toEqual([
      { label: 'Chugoku', prefectures: ['Tottori'] },
    ]);
    expect(filterPrefectures('no such place', [])).toEqual([]);
  });
});
