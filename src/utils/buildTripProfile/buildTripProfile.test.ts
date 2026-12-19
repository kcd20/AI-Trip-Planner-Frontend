import dayjs from 'dayjs';

import { TRAVEL_FORM_DEFAULT_VALUES } from '../../constants';

import buildTripProfile, { profileToFormValues } from './buildTripProfile';

describe('buildTripProfile', () => {
  it('turns the form values into a trip profile', () => {
    expect(
      buildTripProfile({
        ...TRAVEL_FORM_DEFAULT_VALUES,
        destinations: ['Tokyo', 'Kyoto'],
        lengthOfTrip: '3',
        arrivalAirport: 'Haneda Airport (HND)',
        departureAirport: '',
        timeOfArrival: dayjs('2026-01-01T10:30:00'),
        travelMonth: 'unsure',
      })
    ).toStrictEqual({
      destinations: ['Tokyo', 'Kyoto'],
      lengthOfTrip: 3,
      arrivalAirport: 'Haneda Airport (HND)',
      timeOfArrival: '10:30 am',
    });
  });

  it('includes the wizard answers', () => {
    expect(
      buildTripProfile({
        ...TRAVEL_FORM_DEFAULT_VALUES,
        destinations: ['Tokyo', 'Osaka'],
        lengthOfTrip: '7',
        travelMonth: '4',
        monthPart: 'early',
        cherryBlossom: 'yes',
        groupType: 'family',
        groupSize: '4',
        kidsAges: ['6to12'],
        interests: ['food', 'themeParks', 'other'],
        otherInterest: ' pottery ',
        pace: 'relaxed',
        diet: 'allergies',
        allergies: 'peanuts',
        disney: 'disneysea',
        usj: 'no',
        transport: 'pass',
        railPass: 'kansai-area',
      })
    ).toStrictEqual({
      destinations: ['Tokyo', 'Osaka'],
      lengthOfTrip: 7,
      travelMonth: 4,
      monthPart: 'early',
      cherryBlossom: true,
      groupType: 'family',
      groupSize: 4,
      kidsAges: ['6to12'],
      interests: ['food', 'themeParks', 'other'],
      otherInterest: 'pottery',
      pace: 'relaxed',
      diet: 'allergies',
      allergies: 'peanuts',
      disney: 'disneysea',
      usj: false,
      transport: 'pass',
      railPass: 'JR Kansai Area Pass',
    });
  });

  it('drops answers to follow-ups that no longer apply', () => {
    const profile = buildTripProfile({
      ...TRAVEL_FORM_DEFAULT_VALUES,
      destinations: ['Kyoto'],
      lengthOfTrip: '3',
      // was April, so the blossom question was answered
      travelMonth: '8',
      monthPart: 'mid',
      cherryBlossom: 'yes',
      // was family
      groupType: 'couple',
      groupSize: '4',
      kidsAges: ['teens'],
      // was "Other" and theme parks in Tokyo
      interests: ['food'],
      otherInterest: 'pottery',
      disney: 'both',
      diet: 'none',
      allergies: 'peanuts',
      transport: 'ic',
      railPass: 'kansai-area',
    });

    expect(profile).toStrictEqual({
      destinations: ['Kyoto'],
      lengthOfTrip: 3,
      travelMonth: 8,
      monthPart: 'mid',
      groupType: 'couple',
      interests: ['food'],
      diet: 'none',
      transport: 'ic',
    });
  });

  it('sends day trips by name, only while they apply', () => {
    const values = {
      ...TRAVEL_FORM_DEFAULT_VALUES,
      destinations: ['Kyoto'],
      lengthOfTrip: '5',
      travelMonth: 'unsure',
      dayTrips: 'yes',
      // kamakura isn't offered from Kyoto, so it's dropped
      dayTripPicks: ['himeji', 'kamakura', 'nara'],
    };
    expect(buildTripProfile(values)).toMatchObject({
      dayTrips: true,
      // in the order offered
      dayTripPicks: ['Nara', 'Himeji Castle'],
    });
    expect(buildTripProfile({ ...values, dayTrips: 'no' })).not.toHaveProperty(
      'dayTripPicks'
    );
    expect(buildTripProfile({ ...values, dayTrips: 'no' }).dayTrips).toBe(
      false
    );
  });

  it('round-trips a profile through the form', () => {
    const values = {
      ...TRAVEL_FORM_DEFAULT_VALUES,
      destinations: ['Osaka'],
      lengthOfTrip: '5',
      travelMonth: '11',
      monthPart: 'late',
      autumnLeaves: 'no',
      groupType: 'older',
      groupSize: '2',
      limitWalking: 'yes',
      interests: ['food', 'themeParks'],
      usj: 'yes',
      transport: 'pass',
      railPass: 'kansai-wide',
      dayTrips: 'yes',
      dayTripPicks: ['nara', 'kobe'],
    };

    expect(profileToFormValues(buildTripProfile(values))).toStrictEqual(values);
  });

  it('treats a trip saved before the wizard as month not decided', () => {
    expect(
      profileToFormValues({ destinations: ['Tokyo'], lengthOfTrip: 2 })
    ).toMatchObject({ travelMonth: 'unsure', lengthOfTrip: '2' });
  });
});
