/** where each prefecture sits on the 11 × 13 tile map, roughly by geography */
export interface PrefectureTile {
  name: string;
  column: number;
  row: number;
  columnSpan?: number;
  rowSpan?: number;
}

export const TILE_MAP_COLUMNS = 11;

export const PREFECTURE_TILES: PrefectureTile[] = [
  { name: 'Hokkaido', column: 10, row: 1, columnSpan: 2, rowSpan: 2 },
  { name: 'Aomori', column: 11, row: 3 },
  { name: 'Akita', column: 10, row: 4 },
  { name: 'Iwate', column: 11, row: 4 },
  { name: 'Yamagata', column: 10, row: 5 },
  { name: 'Miyagi', column: 11, row: 5 },
  { name: 'Ishikawa', column: 8, row: 6 },
  { name: 'Toyama', column: 9, row: 6 },
  { name: 'Niigata', column: 10, row: 6 },
  { name: 'Fukushima', column: 11, row: 6 },
  { name: 'Fukui', column: 7, row: 7 },
  { name: 'Gifu', column: 8, row: 7 },
  { name: 'Nagano', column: 9, row: 7 },
  { name: 'Gunma', column: 10, row: 7 },
  { name: 'Tochigi', column: 11, row: 7 },
  { name: 'Shimane', column: 3, row: 8 },
  { name: 'Tottori', column: 4, row: 8 },
  { name: 'Hyogo', column: 5, row: 8 },
  { name: 'Kyoto', column: 6, row: 8 },
  { name: 'Shiga', column: 7, row: 8 },
  { name: 'Aichi', column: 8, row: 8 },
  { name: 'Yamanashi', column: 9, row: 8 },
  { name: 'Saitama', column: 10, row: 8 },
  { name: 'Ibaraki', column: 11, row: 8 },
  { name: 'Yamaguchi', column: 2, row: 9 },
  { name: 'Hiroshima', column: 3, row: 9 },
  { name: 'Okayama', column: 4, row: 9 },
  { name: 'Osaka', column: 6, row: 9 },
  { name: 'Nara', column: 7, row: 9 },
  { name: 'Mie', column: 8, row: 9 },
  { name: 'Shizuoka', column: 9, row: 9 },
  { name: 'Tokyo', column: 10, row: 9 },
  { name: 'Chiba', column: 11, row: 9 },
  { name: 'Saga', column: 1, row: 10 },
  { name: 'Fukuoka', column: 2, row: 10 },
  { name: 'Ehime', column: 3, row: 10 },
  { name: 'Kagawa', column: 4, row: 10 },
  { name: 'Tokushima', column: 5, row: 10 },
  { name: 'Wakayama', column: 6, row: 10 },
  { name: 'Kanagawa', column: 10, row: 10 },
  { name: 'Nagasaki', column: 1, row: 11 },
  { name: 'Kumamoto', column: 2, row: 11 },
  { name: 'Oita', column: 3, row: 11 },
  { name: 'Kochi', column: 4, row: 11 },
  { name: 'Kagoshima', column: 2, row: 12 },
  { name: 'Miyazaki', column: 3, row: 12 },
  { name: 'Okinawa', column: 1, row: 13 },
];
