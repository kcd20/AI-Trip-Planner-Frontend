/**
 * Well-known day trips by train, offered when someone staying in one of
 * `from` wants day trips. A trip in a prefecture they already picked isn't
 * offered: that's part of their stay, not a day trip.
 */
export interface DayTrip {
  id: string;
  name: string;
  /** where the place is */
  prefecture: string;
  /** prefectures it's an easy day trip from, roughly 2 hours or less by train */
  from: string[];
}

export const MAX_DAY_TRIP_PICKS = 3;

export const DAY_TRIPS: DayTrip[] = [
  // around Tokyo
  {
    id: 'kamakura',
    name: 'Kamakura',
    prefecture: 'Kanagawa',
    from: ['Tokyo', 'Saitama', 'Chiba'],
  },
  {
    id: 'yokohama',
    name: 'Yokohama',
    prefecture: 'Kanagawa',
    from: ['Tokyo', 'Saitama', 'Chiba'],
  },
  {
    id: 'hakone',
    name: 'Hakone',
    prefecture: 'Kanagawa',
    from: ['Tokyo', 'Shizuoka'],
  },
  {
    id: 'nikko',
    name: 'Nikko',
    prefecture: 'Tochigi',
    from: ['Tokyo', 'Saitama'],
  },
  {
    id: 'kawaguchiko',
    name: 'Mt Fuji and Lake Kawaguchi',
    prefecture: 'Yamanashi',
    from: ['Tokyo', 'Kanagawa'],
  },
  {
    id: 'karuizawa',
    name: 'Karuizawa',
    prefecture: 'Nagano',
    from: ['Tokyo', 'Gunma', 'Saitama'],
  },
  // Kansai
  {
    id: 'kyoto',
    name: 'Kyoto',
    prefecture: 'Kyoto',
    from: ['Osaka', 'Hyogo', 'Nara', 'Shiga'],
  },
  {
    id: 'osaka',
    name: 'Osaka',
    prefecture: 'Osaka',
    from: ['Kyoto', 'Hyogo', 'Nara'],
  },
  {
    id: 'nara',
    name: 'Nara',
    prefecture: 'Nara',
    from: ['Kyoto', 'Osaka', 'Hyogo'],
  },
  { id: 'kobe', name: 'Kobe', prefecture: 'Hyogo', from: ['Osaka', 'Kyoto'] },
  {
    id: 'himeji',
    name: 'Himeji Castle',
    prefecture: 'Hyogo',
    from: ['Osaka', 'Kyoto', 'Okayama'],
  },
  {
    id: 'koyasan',
    name: 'Mount Koya',
    prefecture: 'Wakayama',
    from: ['Osaka'],
  },
  {
    id: 'hikone',
    name: 'Hikone Castle',
    prefecture: 'Shiga',
    from: ['Kyoto', 'Aichi'],
  },
  // Chubu
  { id: 'ise', name: 'Ise Grand Shrine', prefecture: 'Mie', from: ['Aichi'] },
  { id: 'inuyama', name: 'Inuyama', prefecture: 'Aichi', from: ['Gifu'] },
  {
    id: 'shirakawago',
    name: 'Shirakawa-go',
    prefecture: 'Gifu',
    from: ['Ishikawa', 'Toyama'],
  },
  {
    id: 'kanazawa',
    name: 'Kanazawa',
    prefecture: 'Ishikawa',
    from: ['Toyama', 'Fukui'],
  },
  // west
  {
    id: 'kurashiki',
    name: 'Kurashiki',
    prefecture: 'Okayama',
    from: ['Hiroshima', 'Hyogo'],
  },
  {
    id: 'miyajima',
    name: 'Miyajima',
    prefecture: 'Hiroshima',
    from: ['Okayama', 'Yamaguchi'],
  },
  { id: 'beppu', name: 'Beppu', prefecture: 'Oita', from: ['Fukuoka'] },
  {
    id: 'dazaifu',
    name: 'Dazaifu',
    prefecture: 'Fukuoka',
    from: ['Saga', 'Kumamoto'],
  },
  // north
  {
    id: 'matsushima',
    name: 'Matsushima',
    prefecture: 'Miyagi',
    from: ['Iwate', 'Yamagata', 'Fukushima'],
  },
];

/** day trips from the chosen prefectures, leaving out places already picked */
export const getDayTrips = (destinations: string[]): DayTrip[] =>
  DAY_TRIPS.filter(
    (trip) =>
      !destinations.includes(trip.prefecture) &&
      trip.from.some((prefecture) => destinations.includes(prefecture))
  );

export const getDayTrip = (id: string | undefined): DayTrip | undefined =>
  DAY_TRIPS.find((trip) => trip.id === id);
