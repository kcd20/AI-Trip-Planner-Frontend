import getAirportCode from './getAirportCode';

describe('getAirportCode', () => {
  it('returns the IATA code from the airport name', () => {
    expect(getAirportCode('Haneda Airport (HND)')).toBe('HND');
    expect(getAirportCode('Narita International Airport (NRT)')).toBe('NRT');
  });

  it('falls back to the full name when there is no code', () => {
    expect(getAirportCode('Somewhere')).toBe('Somewhere');
  });

  it('returns undefined for an empty value', () => {
    expect(getAirportCode('')).toBeUndefined();
    expect(getAirportCode(undefined)).toBeUndefined();
  });
});
