import getAirportShortName from './getAirportShortName';

describe('getAirportShortName', () => {
  it('drops "Airport" and "International Airport" but keeps the code', () => {
    expect(getAirportShortName('Haneda Airport (HND)')).toBe('Haneda (HND)');
    expect(getAirportShortName('Kansai International Airport (KIX)')).toBe(
      'Kansai (KIX)'
    );
    expect(
      getAirportShortName('Chubu Centrair International Airport (NGO)')
    ).toBe('Chubu Centrair (NGO)');
  });
});
