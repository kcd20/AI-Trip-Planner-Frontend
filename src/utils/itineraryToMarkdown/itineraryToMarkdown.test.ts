import itineraryToMarkdown from './itineraryToMarkdown';

describe('itineraryToMarkdown', () => {
  it('writes the overview, each day and its slots, then the tips', () => {
    expect(
      itineraryToMarkdown({
        overview: 'A quick trip.',
        days: [
          {
            id: 'd1',
            dayNumber: 1,
            prefecture: 'Tokyo',
            title: 'Old and new',
            slots: [
              {
                id: 'd1-afternoon',
                period: 'afternoon',
                area: 'Asakusa',
                items: [
                  {
                    id: 'i1',
                    place: 'Senso-ji',
                    note: 'Tokyo’s oldest temple.',
                    userAdded: false,
                  },
                ],
              },
            ],
          },
        ],
        tips: [{ title: 'Transport', text: 'Get an IC card.' }],
      })
    ).toBe(
      [
        'A quick trip.',
        '',
        '### Day 1: Tokyo – Old and new',
        '',
        '#### Afternoon · Asakusa',
        '- **Senso-ji** – Tokyo’s oldest temple.',
        '',
        '### Travel tips',
        '- **Transport:** Get an IC card.',
      ].join('\n')
    );
  });

  it('includes day trips, directions, stations and places without notes', () => {
    expect(
      itineraryToMarkdown({
        overview: '',
        days: [
          {
            id: 'd2',
            dayNumber: 2,
            prefecture: 'Kyoto',
            dayTrip: 'Nara',
            title: 'Deer and temples',
            slots: [
              {
                id: 'd2-morning',
                period: 'morning',
                area: 'Nara Park',
                travel: 'From Kyoto Station, Kintetsu Line to Kintetsu-Nara.',
                items: [
                  {
                    id: 'i1',
                    place: 'Todai-ji',
                    note: 'Giant Buddha.',
                    station: 'Kintetsu-Nara (Kintetsu Nara Line)',
                    userAdded: false,
                  },
                  { id: 'i2', place: 'Lunch', note: '', userAdded: true },
                ],
              },
            ],
          },
        ],
        tips: [],
      })
    ).toBe(
      [
        '### Day 2: Day trip to Nara – Deer and temples',
        '',
        '#### Morning · Nara Park',
        'Getting there: From Kyoto Station, Kintetsu Line to Kintetsu-Nara.',
        '',
        '- **Todai-ji** – Giant Buddha. · Station: Kintetsu-Nara (Kintetsu Nara Line)',
        '- **Lunch**',
      ].join('\n')
    );
  });
});
