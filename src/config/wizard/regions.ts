/** prefecture → region, for seasons and rail pass coverage */
export type Region =
  | 'hokkaido'
  | 'tohoku'
  | 'kanto'
  | 'chubu'
  | 'kansai'
  | 'chugoku'
  | 'shikoku'
  | 'kyushu'
  | 'okinawa';

const REGION_PREFECTURES: Record<Region, string[]> = {
  hokkaido: ['Hokkaido'],
  tohoku: ['Aomori', 'Iwate', 'Miyagi', 'Akita', 'Yamagata', 'Fukushima'],
  kanto: [
    'Ibaraki',
    'Tochigi',
    'Gunma',
    'Saitama',
    'Chiba',
    'Tokyo',
    'Kanagawa',
  ],
  chubu: [
    'Niigata',
    'Toyama',
    'Ishikawa',
    'Fukui',
    'Yamanashi',
    'Nagano',
    'Gifu',
    'Shizuoka',
    'Aichi',
  ],
  kansai: ['Mie', 'Shiga', 'Kyoto', 'Osaka', 'Hyogo', 'Nara', 'Wakayama'],
  chugoku: ['Tottori', 'Shimane', 'Okayama', 'Hiroshima', 'Yamaguchi'],
  shikoku: ['Tokushima', 'Kagawa', 'Ehime', 'Kochi'],
  kyushu: [
    'Fukuoka',
    'Saga',
    'Nagasaki',
    'Kumamoto',
    'Oita',
    'Miyazaki',
    'Kagoshima',
  ],
  okinawa: ['Okinawa'],
};

export const getRegionPrefectures = (region: Region): string[] =>
  REGION_PREFECTURES[region];

export const getPrefectureRegion = (prefecture: string): Region | undefined =>
  (Object.keys(REGION_PREFECTURES) as Region[]).find((region) =>
    REGION_PREFECTURES[region].includes(prefecture)
  );

/** regions from north to south, with their names, e.g. for the Explore page */
export const REGIONS: { region: Region; label: string }[] = [
  { region: 'hokkaido', label: 'Hokkaido' },
  { region: 'tohoku', label: 'Tohoku' },
  { region: 'kanto', label: 'Kanto' },
  { region: 'chubu', label: 'Chubu' },
  { region: 'kansai', label: 'Kansai' },
  { region: 'chugoku', label: 'Chugoku' },
  { region: 'shikoku', label: 'Shikoku' },
  { region: 'kyushu', label: 'Kyushu' },
  { region: 'okinawa', label: 'Okinawa' },
];
