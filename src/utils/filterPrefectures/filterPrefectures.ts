import PREFECTURE_GUIDE from '../../config/prefectureGuide';
import { Interest } from '../../config/wizard/options';
import { getRegionPrefectures, REGIONS } from '../../config/wizard/regions';

export interface RegionGroup {
  label: string;
  prefectures: string[];
}

const matchesQuery = (name: string, query: string): boolean => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) {
    return true;
  }
  const { highlight, summary, mustSees } = PREFECTURE_GUIDE[name];
  const text = [name, highlight, summary, ...mustSees].join(' ').toLowerCase();
  return words.every((word) => text.includes(word));
};

/**
 * The prefectures matching a search and every chosen interest, grouped by
 * region from north to south. Regions with no matches are left out.
 */
const filterPrefectures = (
  query: string,
  interests: Interest[]
): RegionGroup[] =>
  REGIONS.map(({ region, label }) => ({
    label,
    prefectures: getRegionPrefectures(region).filter(
      (name) =>
        matchesQuery(name, query) &&
        interests.every((interest) =>
          PREFECTURE_GUIDE[name].interests.includes(interest)
        )
    ),
  })).filter(({ prefectures }) => prefectures.length > 0);

export default filterPrefectures;
