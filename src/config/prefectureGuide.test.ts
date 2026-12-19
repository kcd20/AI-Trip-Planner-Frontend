import { describe, expect, it } from 'vitest';

import PREFECTURE_GUIDE from './prefectureGuide';
import { PREFECTURE_TILES } from './prefectureTiles';
import { INTEREST_OPTIONS } from './wizard/options';

describe('PREFECTURE_GUIDE', () => {
  const entries = Object.entries(PREFECTURE_GUIDE);

  it('covers every prefecture on the map, and nothing else', () => {
    const names = PREFECTURE_TILES.map(({ name }) => name).sort();
    expect(Object.keys(PREFECTURE_GUIDE).sort()).toEqual(names);
  });

  it('keeps each entry short and complete', () => {
    entries.forEach(([name, entry]) => {
      expect(entry.highlight.length, name).toBeLessThanOrEqual(80);
      expect(entry.summary.length, name).toBeLessThanOrEqual(260);
      expect(entry.mustSees.length, name).toBeGreaterThanOrEqual(3);
      expect(entry.mustSees.length, name).toBeLessThanOrEqual(4);
      expect(entry.seasons.length, name).toBeGreaterThan(0);
    });
  });

  it('only uses interests the wizard asks about', () => {
    const interests = INTEREST_OPTIONS.map(({ value }) => value).filter(
      (value) => value !== 'other'
    );
    entries.forEach(([name, entry]) => {
      expect(entry.interests.length, name).toBeGreaterThan(0);
      entry.interests.forEach((interest) =>
        expect(interests, name).toContain(interest)
      );
    });
  });
});
