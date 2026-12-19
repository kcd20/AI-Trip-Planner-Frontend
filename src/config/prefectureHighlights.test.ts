import { describe, expect, it } from 'vitest';

import PREFECTURE_HIGHLIGHTS from './prefectureHighlights';
import { PREFECTURE_TILES } from './prefectureTiles';

describe('PREFECTURE_HIGHLIGHTS', () => {
  it('has a short line for every prefecture on the map, and nothing else', () => {
    const names = PREFECTURE_TILES.map(({ name }) => name).sort();
    expect(Object.keys(PREFECTURE_HIGHLIGHTS).sort()).toEqual(names);
    Object.values(PREFECTURE_HIGHLIGHTS).forEach((line) => {
      expect(line.length).toBeLessThanOrEqual(80);
    });
  });
});
