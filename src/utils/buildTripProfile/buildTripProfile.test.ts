import dayjs from 'dayjs';

import buildTripProfile from './buildTripProfile';

describe('buildTripProfile', () => {
  it('turns the form values into a trip profile', () => {
    expect(
      buildTripProfile({
        destinations: ['Tokyo', 'Kyoto'],
        lengthOfTrip: '3',
        arrivalAirport: 'Haneda Airport (HND)',
        departureAirport: '',
        timeOfArrival: dayjs('2026-01-01T10:30:00'),
      })
    ).toEqual({
      destinations: ['Tokyo', 'Kyoto'],
      lengthOfTrip: 3,
      arrivalAirport: 'Haneda Airport (HND)',
      departureAirport: undefined,
      timeOfArrival: '10:30 am',
      timeOfDeparture: undefined,
    });
  });
});
