/** "Kansai International Airport (KIX)" → "Kansai (KIX)", to fit narrow fields */
const getAirportShortName = (airport: string): string =>
  airport.replace(/\s+(International\s+)?Airport(?=\s*\()/i, '');

export default getAirportShortName;
