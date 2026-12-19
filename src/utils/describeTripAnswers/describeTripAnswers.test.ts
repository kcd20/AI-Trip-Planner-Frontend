import { TRAVEL_FORM_DEFAULT_VALUES } from '../../constants';

import {
  describeFlights,
  describeInterests,
  describeTripStyle,
  describeWhen,
  describeWhere,
  describeWho,
} from './describeTripAnswers';

const answers = (values: object) => ({
  ...TRAVEL_FORM_DEFAULT_VALUES,
  ...values,
});

describe('describeTripAnswers', () => {
  it('describes where, with day trips', () => {
    expect(describeWhere(answers({ destinations: ['Tokyo'] }))).toBe('Tokyo');
    expect(
      describeWhere(answers({ destinations: ['Tokyo'], dayTrips: 'no' }))
    ).toBe('Tokyo · No day trips');
    expect(
      describeWhere(answers({ destinations: ['Tokyo'], dayTrips: 'yes' }))
    ).toBe('Tokyo · Day trips');
    expect(
      describeWhere(
        answers({
          destinations: ['Tokyo', 'Kyoto'],
          dayTrips: 'yes',
          dayTripPicks: ['nara', 'kamakura'],
        })
      )
    ).toBe('Tokyo, Kyoto · Day trips: Nara, Kamakura');
  });

  it('describes when', () => {
    expect(
      describeWhen(answers({ travelMonth: 'unsure', lengthOfTrip: '1' }))
    ).toBe('Month not decided · 1 day');
    expect(
      describeWhen(
        answers({
          destinations: ['Kyoto'],
          travelMonth: '4',
          monthPart: 'early',
          lengthOfTrip: '6',
          cherryBlossom: 'yes',
        })
      )
    ).toBe('Early April · 6 days · Cherry blossoms');
  });

  it('describes who, with follow-ups only when they apply', () => {
    expect(describeWho(answers({}))).toBeUndefined();
    expect(
      describeWho(
        answers({
          groupType: 'family',
          groupSize: '5',
          kidsAges: ['under6', 'teens'],
          limitWalking: 'yes',
        })
      )
    ).toBe('Family with kids (5) · Kids: Under 6, Teens');
  });

  it('describes interests, using the typed "something else"', () => {
    expect(
      describeInterests(
        answers({
          interests: ['onsen', 'other'],
          otherInterest: 'Cycling',
          diet: 'halal',
        })
      )
    ).toBe('Onsen, Cycling · Halal');
  });

  it('describes flights with short airport names', () => {
    expect(describeFlights(answers({}))).toBeUndefined();
    expect(
      describeFlights(
        answers({ departureAirport: 'Narita International Airport (NRT)' })
      )
    ).toMatch(/^Depart .*NRT/);
  });

  it('sums up the trip style', () => {
    expect(
      describeTripStyle(
        answers({ travelMonth: '7', groupType: 'solo', interests: ['art'] })
      )
    ).toEqual(['July', 'Solo', 'Art & museums']);
    expect(describeTripStyle(answers({ travelMonth: 'unsure' }))).toEqual([]);
  });
});
