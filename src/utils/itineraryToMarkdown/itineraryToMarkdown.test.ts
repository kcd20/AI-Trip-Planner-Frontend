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
});
