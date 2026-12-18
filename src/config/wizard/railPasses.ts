import { getRegionPrefectures } from './regions';

/**
 * Common rail passes for visitors. Coverage is simplified to whole
 * prefectures and passes change, so the wizard tells people to check the
 * official site. No prices: they change too often.
 */
export interface RailPass {
  id: string;
  name: string;
  /** prefectures it reaches; `null` means the whole country */
  prefectures: string[] | null;
  duration: string;
  /** a catch worth knowing before picking it */
  caveat?: string;
}

const KANSAI_CORE = ['Osaka', 'Kyoto', 'Hyogo', 'Nara', 'Shiga'];

export const RAIL_PASSES: RailPass[] = [
  {
    id: 'jr-pass',
    name: 'Japan Rail Pass',
    prefectures: null,
    duration: '7, 14 or 21 days in a row',
  },
  {
    id: 'jr-east-tohoku',
    name: 'JR East Pass (Tohoku area)',
    prefectures: [
      ...getRegionPrefectures('kanto'),
      ...getRegionPrefectures('tohoku'),
    ],
    duration: 'Any 5 days within 14',
  },
  {
    id: 'jr-east-nagano-niigata',
    name: 'JR East Pass (Nagano, Niigata area)',
    prefectures: [...getRegionPrefectures('kanto'), 'Nagano', 'Niigata'],
    duration: 'Any 5 days within 14',
  },
  {
    id: 'tokyo-wide',
    name: 'JR Tokyo Wide Pass',
    prefectures: [...getRegionPrefectures('kanto'), 'Yamanashi'],
    duration: '3 days in a row',
  },
  {
    id: 'hokuriku-arch',
    name: 'Hokuriku Arch Pass',
    prefectures: [
      'Tokyo',
      'Saitama',
      'Gunma',
      'Nagano',
      'Toyama',
      'Ishikawa',
      'Fukui',
      'Shiga',
      'Kyoto',
      'Osaka',
    ],
    duration: '7 days in a row',
    caveat:
      'Tokyo to Kyoto or Osaka only via Kanazawa, not the Tokaido Shinkansen',
  },
  {
    id: 'takayama-hokuriku',
    name: 'Takayama-Hokuriku Area Tourist Pass',
    prefectures: ['Aichi', 'Gifu', 'Toyama', 'Ishikawa'],
    duration: '5 days in a row',
  },
  {
    id: 'kansai-area',
    name: 'JR Kansai Area Pass',
    prefectures: KANSAI_CORE,
    duration: '1–4 days in a row',
  },
  {
    id: 'kansai-wide',
    name: 'JR Kansai Wide Area Pass',
    prefectures: [...KANSAI_CORE, 'Wakayama', 'Okayama', 'Tottori'],
    duration: '5 days in a row',
  },
  {
    id: 'kansai-hiroshima',
    name: 'JR Kansai-Hiroshima Area Pass',
    prefectures: [...KANSAI_CORE, 'Okayama', 'Hiroshima'],
    duration: '5 days in a row',
  },
  {
    id: 'sanyo-sanin',
    name: 'JR Sanyo-San’in Area Pass',
    prefectures: [
      ...KANSAI_CORE,
      ...getRegionPrefectures('chugoku'),
      'Fukuoka',
    ],
    duration: '7 days in a row',
  },
  {
    id: 'hokkaido',
    name: 'JR Hokkaido Rail Pass',
    prefectures: ['Hokkaido'],
    duration: '5, 7 or 10 days in a row',
  },
  {
    id: 'shikoku',
    name: 'All Shikoku Rail Pass',
    prefectures: getRegionPrefectures('shikoku'),
    duration: '3, 4, 5 or 7 days in a row',
  },
  {
    id: 'kyushu-all',
    name: 'JR Kyushu Rail Pass (All Kyushu)',
    prefectures: getRegionPrefectures('kyushu'),
    duration: '3, 5 or 7 days in a row',
  },
  {
    id: 'kyushu-northern',
    name: 'JR Kyushu Rail Pass (Northern Kyushu)',
    prefectures: ['Fukuoka', 'Saga', 'Nagasaki', 'Kumamoto', 'Oita'],
    duration: '3 or 5 days in a row',
  },
];

export interface RankedRailPass extends RailPass {
  covered: string[];
  notCovered: string[];
}

/**
 * passes that reach at least one destination: most destinations first,
 * then the regional ones before the nationwide pass
 */
export const getRankedRailPasses = (destinations: string[]): RankedRailPass[] =>
  RAIL_PASSES.map((pass) => {
    const covered = destinations.filter(
      (destination) =>
        pass.prefectures === null || pass.prefectures.includes(destination)
    );
    return {
      ...pass,
      covered,
      notCovered: destinations.filter(
        (destination) => !covered.includes(destination)
      ),
    };
  })
    .filter((pass) => pass.covered.length > 0)
    .sort(
      (a, b) =>
        b.covered.length - a.covered.length ||
        (a.prefectures?.length ?? 99) - (b.prefectures?.length ?? 99)
    );

export const getRailPass = (id: string | undefined): RailPass | undefined =>
  RAIL_PASSES.find((pass) => pass.id === id);
