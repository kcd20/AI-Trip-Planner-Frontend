/** "Haneda Airport (HND)" → "HND"; falls back to the full name */
const getAirportCode = (airport: string | undefined): string | undefined => {
  if (!airport) {
    return undefined;
  }
  return airport.match(/\(([A-Z]{3})\)\s*$/)?.[1] ?? airport;
};

export default getAirportCode;
