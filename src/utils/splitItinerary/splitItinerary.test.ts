import splitItinerary from './splitItinerary';

const SAMPLE = `This 3-day itinerary is fast-paced.

### **Logistics Note**
Buy a **JR Pass** in advance.

---

### **Day 1: Tokyo – Tradition Meets Neon**
*   **1:30 PM: Asakusa.** Visit **Senso-ji Temple**.

---

### **Day 2: Kyoto – The Cultural Heart**
#### Morning
*   Fushimi Inari Shrine.

---

### **Day 3: Kyoto Morning & Return to Tokyo**
*   Arashiyama Bamboo Grove.

---

### **Quick Tips for a 3-Day Trip:**
1.  **Luggage:** Use takkyubin.
`;

describe('splitItinerary', () => {
  it('splits the overview, days and closing sections', () => {
    const { overview, days, extras } = splitItinerary(SAMPLE, [
      'Tokyo',
      'Kyoto',
    ]);

    expect(overview).toBe(
      'This 3-day itinerary is fast-paced.\n\n### **Logistics Note**\nBuy a **JR Pass** in advance.'
    );
    expect(days).toHaveLength(3);
    expect(days[0]).toEqual({
      id: 'day-1',
      dayNumber: 1,
      place: 'Tokyo',
      title: 'Tradition Meets Neon',
      body: '*   **1:30 PM: Asakusa.** Visit **Senso-ji Temple**.',
    });
    expect(days[1].body).toBe('#### Morning\n*   Fushimi Inari Shrine.');
    // no separator, but the heading names a destination
    expect(days[2]).toMatchObject({
      place: 'Kyoto',
      title: 'Kyoto Morning & Return to Tokyo',
    });
    expect(extras).toEqual([
      {
        id: 'section-1',
        title: 'Quick Tips for a 3-Day Trip',
        body: '1.  **Luggage:** Use takkyubin.',
      },
    ]);
  });

  it('keeps a same-level heading between days inside the day', () => {
    const { days, extras } = splitItinerary(
      '## Day 1\nA\n## Morning\nB\n## Day 2\nC\n## Tips\nD'
    );

    expect(days.map((day) => day.body)).toEqual(['A\n## Morning\nB', 'C']);
    expect(extras.map((extra) => extra.title)).toEqual(['Tips']);
  });

  it('recognises days written as bold lines', () => {
    const { days } = splitItinerary(
      'Intro\n\n**Day 1: Sapporo**\n- Odori Park\n\n**Day 2:**\n- Otaru',
      ['Hokkaido']
    );

    expect(days).toEqual([
      expect.objectContaining({
        dayNumber: 1,
        title: 'Sapporo',
        body: '- Odori Park',
      }),
      expect.objectContaining({
        dayNumber: 2,
        title: 'Day 2',
        body: '- Otaru',
      }),
    ]);
  });

  it('returns everything as the overview when there are no days', () => {
    expect(splitItinerary('  Just some notes.\n')).toEqual({
      overview: 'Just some notes.',
      days: [],
      extras: [],
    });
  });

  it('does not treat "Day trips" as a day', () => {
    const { days, overview } = splitItinerary('## Day trips from Tokyo\nNikko');
    expect(days).toHaveLength(0);
    expect(overview).toContain('Day trips');
  });
});
