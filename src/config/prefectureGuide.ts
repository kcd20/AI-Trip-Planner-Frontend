import { Interest } from './wizard/options';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export interface PrefectureGuideEntry {
  /** one line, for the map's tooltip */
  highlight: string;
  /** two or three sentences on what it's like and known for */
  summary: string;
  /** three or four sights not to miss */
  mustSees: string[];
  /** the wizard's interests it's especially good for */
  interests: Interest[];
  /** the best times to go */
  seasons: Season[];
}

/** what each prefecture is known for, for the map and the Explore page */
const PREFECTURE_GUIDE: Record<string, PrefectureGuideEntry> = {
  Hokkaido: {
    highlight:
      'Powder snow, Sapporo, fresh seafood and summer lavender in Furano',
    summary:
      'Japan’s wild northern island, with world-class powder snow in winter and cool, flower-filled summers. Sapporo, Otaru and Hakodate are known for seafood, ramen and beer.',
    mustSees: [
      'Niseko ski resorts',
      'Furano lavender fields',
      'Otaru Canal',
      'Hakodate night view',
    ],
    interests: ['nature', 'food', 'onsen'],
    seasons: ['winter', 'summer'],
  },
  Aomori: {
    highlight: 'The Nebuta festival, apples and the Oirase Gorge',
    summary:
      'At the northern tip of Honshu, famous for the giant lit floats of the Nebuta festival each August and for Japan’s best apples. Lake Towada and the Oirase stream are stunning in autumn.',
    mustSees: [
      'Nebuta Museum Wa Rasse',
      'Oirase Gorge',
      'Lake Towada',
      'Hirosaki Castle',
    ],
    interests: ['nature', 'history', 'food'],
    seasons: ['summer', 'autumn', 'winter'],
  },
  Akita: {
    highlight: 'Kakunodate’s samurai district, Lake Tazawa and Akita dogs',
    summary:
      'A quiet, rural prefecture of samurai houses, deep lakes and remote hot springs. Kakunodate’s weeping cherry trees draw visitors in spring.',
    mustSees: [
      'Kakunodate samurai district',
      'Lake Tazawa',
      'Nyuto Onsen',
      'Oga Peninsula',
    ],
    interests: ['history', 'nature', 'onsen'],
    seasons: ['spring', 'autumn', 'winter'],
  },
  Iwate: {
    highlight: 'Chuson-ji temple in Hiraizumi and the rugged Sanriku coast',
    summary:
      'Japan’s second-largest prefecture, home to the gilded Chuson-ji temple in Hiraizumi, a World Heritage site. Its Pacific coast has dramatic cliffs and fresh seafood.',
    mustSees: [
      'Chuson-ji',
      'Motsu-ji garden',
      'Geibikei Gorge',
      'Jodogahama Beach',
    ],
    interests: ['history', 'nature'],
    seasons: ['spring', 'autumn'],
  },
  Yamagata: {
    highlight: 'Yamadera mountain temple, Ginzan Onsen and cherries',
    summary:
      'Mountain temples, snowy hot spring towns and orchards of cherries and pears. In winter the trees on Mt Zao are coated in ice, forming “snow monsters”.',
    mustSees: [
      'Yamadera (Risshaku-ji)',
      'Ginzan Onsen',
      'Zao Onsen',
      'Mogami River boat ride',
    ],
    interests: ['onsen', 'nature', 'history'],
    seasons: ['winter', 'summer', 'autumn'],
  },
  Miyagi: {
    highlight: 'The islands of Matsushima Bay and Sendai’s grilled beef tongue',
    summary:
      'The gateway to Tohoku, with the lively city of Sendai and the pine-covered islands of Matsushima, one of Japan’s three most celebrated views. Try Sendai’s grilled beef tongue (gyutan).',
    mustSees: ['Matsushima Bay', 'Zuigan-ji', 'Zuihoden', 'Naruko Onsen'],
    interests: ['nature', 'food', 'history'],
    seasons: ['summer', 'autumn'],
  },
  Ishikawa: {
    highlight: 'Kanazawa’s Kenroku-en garden, gold leaf and samurai streets',
    summary:
      'Kanazawa is one of Japan’s best-preserved castle towns, with geisha and samurai districts, traditional crafts and superb seafood. It’s about two and a half hours from Tokyo by Shinkansen.',
    mustSees: [
      'Kenroku-en',
      'Higashi Chaya district',
      '21st Century Museum of Contemporary Art',
      'Omicho Market',
    ],
    interests: ['history', 'art', 'food'],
    seasons: ['spring', 'autumn', 'winter'],
  },
  Toyama: {
    highlight: 'Snow walls on the Tateyama Kurobe Alpine Route and seafood',
    summary:
      'Mountains plunge to the sea here. The Tateyama Kurobe Alpine Route crosses the Northern Alps between towering spring snow walls, and Toyama Bay is known for firefly squid and white shrimp.',
    mustSees: [
      'Tateyama Kurobe Alpine Route',
      'Kurobe Dam',
      'Gokayama',
      'Toyama Glass Art Museum',
    ],
    interests: ['nature', 'food', 'art'],
    seasons: ['spring', 'summer', 'autumn'],
  },
  Niigata: {
    highlight: 'Rice, sake and ski resorts such as Yuzawa',
    summary:
      'Japan’s rice basket, famous for koshihikari rice and for having more sake breweries than any other prefecture. Heavy snow makes Yuzawa an easy ski trip from Tokyo.',
    mustSees: [
      'Echigo-Yuzawa ski resorts',
      'Sado Island',
      'Ponshukan sake tasting',
      'Kiyotsu Gorge Tunnel',
    ],
    interests: ['food', 'nature', 'onsen'],
    seasons: ['winter', 'summer'],
  },
  Fukushima: {
    highlight: 'Tsuruga Castle in Aizu and the thatched Ouchi-juku post town',
    summary:
      'A large, mountainous prefecture with samurai history in Aizu-Wakamatsu and the thatched-roof post town of Ouchi-juku. The lakes and highlands around Mt Bandai are lovely in autumn.',
    mustSees: [
      'Tsuruga Castle',
      'Ouchi-juku',
      'Lake Inawashiro',
      'Goshikinuma Ponds',
    ],
    interests: ['history', 'nature', 'onsen'],
    seasons: ['autumn', 'winter', 'spring'],
  },
  Fukui: {
    highlight: 'The dinosaur museum, Tojinbo cliffs and Eihei-ji temple',
    summary:
      'A quiet Sea of Japan prefecture with one of the world’s top dinosaur museums and the Zen temple of Eihei-ji. Winter brings prized echizen crab.',
    mustSees: [
      'Fukui Prefectural Dinosaur Museum',
      'Eihei-ji',
      'Tojinbo cliffs',
      'Ichijodani ruins',
    ],
    interests: ['history', 'nature', 'food'],
    seasons: ['winter', 'spring', 'autumn'],
  },
  Gifu: {
    highlight: 'Shirakawa-go’s thatched farmhouses and old-town Takayama',
    summary:
      'In the mountains of central Japan, with the old merchant town of Takayama and the thatched farmhouses of Shirakawa-go. Cormorant fishing lights up the Nagara River on summer nights.',
    mustSees: [
      'Shirakawa-go',
      'Takayama old town',
      'Gero Onsen',
      'Gifu Castle',
    ],
    interests: ['history', 'nature', 'onsen'],
    seasons: ['winter', 'autumn', 'spring'],
  },
  Nagano: {
    highlight: 'The Japanese Alps, snow monkeys and Matsumoto Castle',
    summary:
      'The roof of Japan, full of Alpine peaks, ski resorts and hot springs. It hosted the 1998 Winter Olympics and is home to wild snow monkeys that bathe in a hot spring.',
    mustSees: [
      'Jigokudani Monkey Park',
      'Matsumoto Castle',
      'Zenko-ji',
      'Kamikochi',
    ],
    interests: ['nature', 'onsen', 'history'],
    seasons: ['winter', 'summer', 'autumn'],
  },
  Gunma: {
    highlight: 'Hot spring towns such as Kusatsu and Ikaho',
    summary:
      'Hot spring country north of Tokyo, led by Kusatsu, one of Japan’s most famous onsen towns. The Tomioka Silk Mill is a World Heritage site.',
    mustSees: [
      'Kusatsu Onsen',
      'Ikaho stone steps',
      'Tomioka Silk Mill',
      'Minakami',
    ],
    interests: ['onsen', 'nature', 'history'],
    seasons: ['winter', 'autumn'],
  },
  Tochigi: {
    highlight: 'Nikko’s ornate shrines and Kegon Falls',
    summary:
      'Home to Nikko, where lavishly decorated shrines stand among cedar forests, with lakes and waterfalls higher up. An easy day trip or overnight from Tokyo.',
    mustSees: [
      'Nikko Toshogu',
      'Kegon Falls',
      'Lake Chuzenji',
      'Kinugawa Onsen',
    ],
    interests: ['history', 'nature', 'onsen'],
    seasons: ['autumn', 'spring', 'summer'],
  },
  Shimane: {
    highlight: 'Izumo Taisha shrine and Matsue Castle',
    summary:
      'Myth-steeped and uncrowded, with Izumo Taisha, one of Japan’s oldest shrines, and Matsue’s original castle. The garden at the Adachi Museum of Art is often ranked the best in Japan.',
    mustSees: [
      'Izumo Taisha',
      'Matsue Castle',
      'Adachi Museum of Art',
      'Iwami Ginzan silver mine',
    ],
    interests: ['history', 'art', 'nature'],
    seasons: ['spring', 'autumn'],
  },
  Tottori: {
    highlight: 'Sand dunes on the Sea of Japan coast',
    summary:
      'Japan’s least populous prefecture, best known for the vast Tottori Sand Dunes. It also has hot springs and fresh snow crab in winter.',
    mustSees: [
      'Tottori Sand Dunes',
      'The Sand Museum',
      'Mt Daisen',
      'Misasa Onsen',
    ],
    interests: ['nature', 'onsen', 'food'],
    seasons: ['summer', 'autumn', 'winter'],
  },
  Hyogo: {
    highlight: 'Himeji Castle, Kobe beef and Arima Onsen',
    summary:
      'Stretching from the Seto Inland Sea to the Sea of Japan, with Himeji Castle, cosmopolitan Kobe and the onsen towns of Arima and Kinosaki.',
    mustSees: ['Himeji Castle', 'Kobe', 'Arima Onsen', 'Kinosaki Onsen'],
    interests: ['history', 'food', 'onsen'],
    seasons: ['spring', 'autumn', 'winter'],
  },
  Kyoto: {
    highlight:
      'Historic temples, geisha districts and Fushimi Inari’s torii gates',
    summary:
      'Japan’s imperial capital for over a thousand years, with around 1,600 temples, wooden townhouses and geisha districts. Busy in cherry blossom and autumn leaf season, but unforgettable.',
    mustSees: [
      'Fushimi Inari Taisha',
      'Kinkaku-ji',
      'Arashiyama bamboo grove',
      'Kiyomizu-dera',
    ],
    interests: ['history', 'food', 'art'],
    seasons: ['spring', 'autumn'],
  },
  Shiga: {
    highlight: 'Lake Biwa, Japan’s largest lake, and Hikone Castle',
    summary:
      'Wraps around Lake Biwa, Japan’s largest lake, just east of Kyoto. Hikone Castle is one of only twelve castles in Japan with an original keep.',
    mustSees: [
      'Hikone Castle',
      'Enryaku-ji on Mt Hiei',
      'Shirahige Shrine',
      'Omihachiman canals',
    ],
    interests: ['history', 'nature'],
    seasons: ['spring', 'summer', 'autumn'],
  },
  Aichi: {
    highlight: 'Nagoya Castle, Toyota and hearty Nagoya food',
    summary:
      'Centred on Nagoya, one of Japan’s biggest cities and the heart of its car industry. Known for hearty local dishes like miso katsu and hitsumabushi eel, and home to Ghibli Park.',
    mustSees: [
      'Nagoya Castle',
      'Atsuta Shrine',
      'Toyota Commemorative Museum',
      'Ghibli Park',
    ],
    interests: ['food', 'history', 'popCulture'],
    seasons: ['spring', 'autumn'],
  },
  Yamanashi: {
    highlight: 'Mt Fuji views from the Fuji Five Lakes, plus wine and fruit',
    summary:
      'Mt Fuji’s northern side, with classic views across the Fuji Five Lakes. The Kofu basin grows grapes and peaches and makes much of Japan’s wine.',
    mustSees: [
      'Lake Kawaguchi',
      'Chureito Pagoda',
      'Oshino Hakkai',
      'Fuji-Q Highland',
    ],
    interests: ['nature', 'food', 'themeParks'],
    seasons: ['autumn', 'winter', 'spring'],
  },
  Saitama: {
    highlight: 'Kawagoe’s “Little Edo” streets and the Chichibu hills',
    summary:
      'Tokyo’s northern neighbour, with the old storehouse streets of Kawagoe and the green hills of Chichibu. An easy escape from the city.',
    mustSees: [
      'Kawagoe Kurazukuri Street',
      'Chichibu Shrine',
      'The Railway Museum',
      'Nagatoro river boats',
    ],
    interests: ['history', 'nature', 'food'],
    seasons: ['spring', 'autumn'],
  },
  Ibaraki: {
    highlight: 'Hitachi Seaside Park’s flower fields and Kairaku-en garden',
    summary:
      'North-east of Tokyo, known for Hitachi Seaside Park’s hills of blue nemophila in spring and red kochia in autumn. Mito’s Kairaku-en is one of Japan’s three great gardens.',
    mustSees: [
      'Hitachi Seaside Park',
      'Kairaku-en',
      'Fukuroda Falls',
      'Ushiku Daibutsu',
    ],
    interests: ['nature', 'history'],
    seasons: ['spring', 'autumn'],
  },
  Yamaguchi: {
    highlight: 'The arched Kintaikyo Bridge and Akiyoshido cave',
    summary:
      'The western tip of Honshu, with the five-arched Kintaikyo Bridge, one of Japan’s largest limestone caves and the fugu (pufferfish) of Shimonoseki.',
    mustSees: [
      'Kintaikyo Bridge',
      'Akiyoshido Cave',
      'Motonosumi Shrine',
      'Hagi old town',
    ],
    interests: ['history', 'nature', 'food'],
    seasons: ['spring', 'autumn'],
  },
  Hiroshima: {
    highlight: 'Peace Memorial Park and Miyajima’s floating torii gate',
    summary:
      'Hiroshima’s Peace Memorial Park tells the story of the 1945 atomic bombing, and the island of Miyajima has the famous “floating” torii gate. Try Hiroshima-style okonomiyaki.',
    mustSees: [
      'Peace Memorial Park and Museum',
      'Itsukushima Shrine, Miyajima',
      'Hiroshima Castle',
      'Onomichi',
    ],
    interests: ['history', 'food', 'nature'],
    seasons: ['spring', 'autumn'],
  },
  Okayama: {
    highlight: 'Korakuen garden and Kurashiki’s canal quarter',
    summary:
      'Sunny and easy-going, with Korakuen, one of Japan’s three great gardens, and Kurashiki’s canal-side old town. A gateway to the art islands of the Seto Inland Sea.',
    mustSees: [
      'Korakuen',
      'Okayama Castle',
      'Kurashiki Bikan Historical Quarter',
      'Ohara Museum of Art',
    ],
    interests: ['history', 'art', 'nature'],
    seasons: ['spring', 'autumn'],
  },
  Osaka: {
    highlight:
      'Street food in Dotonbori, Osaka Castle and Universal Studios Japan',
    summary:
      'Japan’s kitchen: a lively, down-to-earth city famous for street food, neon and nightlife. Universal Studios Japan, and day trips to Kyoto, Nara and Kobe, are all close by.',
    mustSees: [
      'Dotonbori',
      'Osaka Castle',
      'Universal Studios Japan',
      'Kuromon Ichiba Market',
    ],
    interests: ['food', 'nightlife', 'shopping', 'themeParks'],
    seasons: ['spring', 'autumn', 'winter'],
  },
  Nara: {
    highlight: 'Friendly deer and the giant bronze Buddha at Todai-ji',
    summary:
      'Japan’s first permanent capital, with giant temples and over a thousand free-roaming deer in Nara Park. An easy trip from Kyoto or Osaka.',
    mustSees: ['Todai-ji', 'Nara Park', 'Kasuga Taisha', 'Horyu-ji'],
    interests: ['history', 'nature'],
    seasons: ['spring', 'autumn'],
  },
  Mie: {
    highlight: 'Ise Grand Shrine and pearls from Toba',
    summary:
      'Home to Ise Jingu, Shinto’s most sacred shrine, and the pearl-diving coast of Ise-Shima. Matsusaka beef is among Japan’s finest wagyu.',
    mustSees: [
      'Ise Grand Shrine',
      'Okage Yokocho',
      'Meoto Iwa (the Wedded Rocks)',
      'Mikimoto Pearl Island',
    ],
    interests: ['history', 'food', 'nature'],
    seasons: ['spring', 'autumn'],
  },
  Shizuoka: {
    highlight: 'Mt Fuji, green tea fields and the Izu Peninsula',
    summary:
      'Mt Fuji’s southern side, with green tea plantations, the hot springs and beaches of the Izu Peninsula, and Fuji views from the Shinkansen.',
    mustSees: [
      'Miho no Matsubara',
      'Shiraito Falls',
      'Atami and Shuzenji on the Izu Peninsula',
      'Nihondaira',
    ],
    interests: ['nature', 'onsen', 'food'],
    seasons: ['spring', 'autumn', 'winter'],
  },
  Tokyo: {
    highlight: 'Neon Shinjuku and Shibuya, old Asakusa and world-class food',
    summary:
      'One of the world’s biggest cities, with neon districts, quiet shrines and endless food and shopping. Every neighbourhood feels different, from historic Asakusa to trendy Shibuya.',
    mustSees: [
      'Senso-ji, Asakusa',
      'Shibuya Crossing',
      'Meiji Jingu',
      'teamLab Planets',
    ],
    interests: ['food', 'shopping', 'nightlife', 'popCulture', 'art'],
    seasons: ['spring', 'autumn', 'winter'],
  },
  Chiba: {
    highlight: 'Tokyo Disney Resort and the temple town of Narita',
    summary:
      'Next to Tokyo, home to Tokyo Disneyland and DisneySea, Narita Airport and the old temple town of Narita. The Boso Peninsula has beaches and coastal scenery.',
    mustSees: [
      'Tokyo Disney Resort',
      'Naritasan Shinsho-ji',
      'Mt Nokogiri',
      'Sawara old town',
    ],
    interests: ['themeParks', 'history', 'nature'],
    seasons: ['spring', 'summer', 'autumn'],
  },
  Saga: {
    highlight: 'Arita and Imari porcelain and the Yoshinogari ruins',
    summary:
      'A small, quiet prefecture famous for porcelain from Arita and Imari and the hot springs of Ureshino and Takeo. The Yoshinogari ruins show life around 2,000 years ago.',
    mustSees: [
      'Arita',
      'Yoshinogari Historical Park',
      'Ureshino Onsen',
      'Yutoku Inari Shrine',
    ],
    interests: ['art', 'history', 'onsen'],
    seasons: ['spring', 'autumn'],
  },
  Fukuoka: {
    highlight: 'Hakata ramen, yatai food stalls and Dazaifu Tenmangu shrine',
    summary:
      'Kyushu’s lively hub, known for rich tonkotsu ramen and open-air yatai food stalls by the river. Easy to reach by air, and close to the shrine town of Dazaifu.',
    mustSees: [
      'Nakasu yatai stalls',
      'Dazaifu Tenmangu',
      'Ohori Park',
      'Canal City Hakata',
    ],
    interests: ['food', 'nightlife', 'shopping', 'history'],
    seasons: ['spring', 'autumn', 'winter'],
  },
  Ehime: {
    highlight: 'Dogo Onsen, Matsuyama Castle and mikan oranges',
    summary:
      'On Shikoku, home to Dogo Onsen, one of Japan’s oldest hot springs, and hilltop Matsuyama Castle. Famous for mikan citrus and the Shimanami Kaido cycling route.',
    mustSees: [
      'Dogo Onsen Honkan',
      'Matsuyama Castle',
      'Shimanami Kaido',
      'Uchiko old town',
    ],
    interests: ['onsen', 'history', 'nature'],
    seasons: ['spring', 'autumn'],
  },
  Kagawa: {
    highlight: 'Sanuki udon and the art island of Naoshima',
    summary:
      'Japan’s smallest prefecture and its udon capital. Ferries run to Naoshima and the other art islands of the Seto Inland Sea.',
    mustSees: [
      'Ritsurin Garden',
      'Naoshima',
      'Kotohira-gu (Konpira-san)',
      'Shodoshima',
    ],
    interests: ['food', 'art', 'nature'],
    seasons: ['spring', 'autumn'],
  },
  Tokushima: {
    highlight: 'The Awa Odori dance festival and the Naruto whirlpools',
    summary:
      'Eastern Shikoku, known for the Awa Odori dance festival each August and the swirling Naruto whirlpools. Deep in the mountains, the Iya Valley has vine bridges over gorges.',
    mustSees: [
      'Naruto whirlpools',
      'Iya Valley vine bridges',
      'Oboke Gorge',
      'Otsuka Museum of Art',
    ],
    interests: ['nature', 'history', 'art'],
    seasons: ['summer', 'autumn', 'spring'],
  },
  Wakayama: {
    highlight: 'Mount Koya’s temples and the Kumano Kodo pilgrimage trails',
    summary:
      'South of Osaka, with the temple town of Mount Koya, the Kumano Kodo pilgrimage trails and the hot springs of Shirahama. Many visitors stay overnight in a temple.',
    mustSees: [
      'Okunoin, Mount Koya',
      'Kumano Kodo trails',
      'Nachi Falls',
      'Shirahama',
    ],
    interests: ['history', 'nature', 'onsen'],
    seasons: ['spring', 'summer', 'autumn'],
  },
  Kanagawa: {
    highlight: 'Kamakura’s Great Buddha, Hakone hot springs and Yokohama',
    summary:
      'Just south of Tokyo: Yokohama’s waterfront and Chinatown, Kamakura’s temples and Great Buddha, and Hakone’s hot springs with views of Mt Fuji.',
    mustSees: [
      'Great Buddha of Kamakura',
      'Hakone',
      'Yokohama Chinatown',
      'Enoshima',
    ],
    interests: ['history', 'onsen', 'food', 'nature'],
    seasons: ['spring', 'summer', 'autumn'],
  },
  Nagasaki: {
    highlight: 'The Peace Park, Glover Garden and Dejima’s trading history',
    summary:
      'A harbour city with centuries of trade with Europe and China, and the site of the second atomic bombing in 1945. Its hillsides glow at night, and offshore islands have old churches.',
    mustSees: [
      'Nagasaki Peace Park',
      'Glover Garden',
      'Gunkanjima (Battleship Island)',
      'Huis Ten Bosch',
    ],
    interests: ['history', 'nature', 'themeParks'],
    seasons: ['spring', 'autumn', 'winter'],
  },
  Kumamoto: {
    highlight: 'Kumamoto Castle and the active volcano Mt Aso',
    summary:
      'Central Kyushu, home to the restored Kumamoto Castle and the huge caldera of Mt Aso. Kumamon, the bear mascot, is everywhere.',
    mustSees: [
      'Kumamoto Castle',
      'Mt Aso',
      'Suizen-ji Jojuen',
      'Kurokawa Onsen',
    ],
    interests: ['nature', 'history', 'onsen'],
    seasons: ['spring', 'autumn'],
  },
  Oita: {
    highlight: 'The hot spring towns of Beppu and Yufuin',
    summary:
      'Japan’s hot spring capital, with more hot spring sources than any other prefecture. See Beppu’s steaming “hells” and stay in the quieter, arty town of Yufuin.',
    mustSees: ['The Hells of Beppu', 'Yufuin', 'Usa Jingu', 'Takegawara Onsen'],
    interests: ['onsen', 'nature', 'food'],
    seasons: ['autumn', 'winter', 'spring'],
  },
  Kochi: {
    highlight: 'Seared bonito (katsuo tataki) and the clear Shimanto River',
    summary:
      'Wild, laid-back southern Shikoku, with the clear Shimanto River and a long Pacific coast. Famous for katsuo tataki, bonito seared over a straw fire.',
    mustSees: [
      'Kochi Castle',
      'Hirome Market',
      'Katsurahama',
      'Shimanto River',
    ],
    interests: ['food', 'nature', 'history'],
    seasons: ['spring', 'summer', 'autumn'],
  },
  Kagoshima: {
    highlight: 'The Sakurajima volcano and Yakushima’s ancient cedars',
    summary:
      'Southern Kyushu, facing the smoking Sakurajima volcano across the bay. Islands such as Yakushima have mossy forests and cedars thousands of years old.',
    mustSees: ['Sakurajima', 'Sengan-en', 'Yakushima', 'Ibusuki sand baths'],
    interests: ['nature', 'onsen', 'history'],
    seasons: ['spring', 'autumn', 'winter'],
  },
  Miyazaki: {
    highlight: 'Takachiho Gorge and surf beaches',
    summary:
      'Warm, green south-east Kyushu, with the mythical Takachiho Gorge and surf beaches along the Nichinan coast. Known for mangoes and Miyazaki beef.',
    mustSees: [
      'Takachiho Gorge',
      'Aoshima Shrine',
      'Udo Shrine',
      'Nichinan coast',
    ],
    interests: ['nature', 'history', 'food'],
    seasons: ['spring', 'summer', 'autumn'],
  },
  Okinawa: {
    highlight: 'Tropical beaches, coral reefs and Ryukyu culture',
    summary:
      'Japan’s subtropical islands, with white beaches, coral reefs and a distinct Ryukyu culture. Great for diving and relaxing, on the main island or the outer islands.',
    mustSees: [
      'Churaumi Aquarium',
      'Shuri Castle Park',
      'Kerama Islands',
      'Kokusai-dori',
    ],
    interests: ['nature', 'food', 'history'],
    seasons: ['spring', 'summer', 'autumn'],
  },
};

export default PREFECTURE_GUIDE;
