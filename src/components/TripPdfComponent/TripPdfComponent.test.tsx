import '@testing-library/jest-dom';
import { render } from '@testing-library/react';
import { ReactNode } from 'react';
import { vi } from 'vitest';

import { TripItinerary } from '../../types/TripItinerary';

import TripPdfComponent from './TripPdfComponent';

vi.mock('@react-pdf/renderer', () => ({
  Document: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Page: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  View: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  Text: ({
    children,
    render: renderText,
  }: {
    children?: ReactNode;
    render?: (props: { pageNumber: number; totalPages: number }) => string;
  }) => (
    <span>
      {renderText ? renderText({ pageNumber: 1, totalPages: 2 }) : children}
    </span>
  ),
  StyleSheet: { create: <T,>(styles: T) => styles },
}));

const ITINERARY: TripItinerary = {
  overview: 'Five easy days.',
  days: [
    {
      id: 'd1',
      dayNumber: 1,
      prefecture: 'Tokyo',
      title: 'Arrival',
      slots: [
        {
          id: 'd1-evening',
          period: 'evening',
          area: 'Shinjuku',
          items: [
            {
              id: 'a',
              place: 'Omoide Yokocho',
              note: 'Small bars.',
              userAdded: false,
            },
          ],
        },
      ],
    },
  ],
  tips: [{ title: 'Cash', text: 'Carry some.' }],
};

const BASE = {
  destinations: ['Tokyo', 'Kyoto', 'Osaka'],
  lengthOfTrip: '5',
  arrivalAirport: 'Haneda Airport (HND)',
  timeOfArrival: '10:30 am',
};

describe('TripPdfComponent', () => {
  it('shows the trip, its facts and the structured itinerary', () => {
    const { container } = render(
      <TripPdfComponent
        {...BASE}
        itinerary={ITINERARY}
        style={['Mid May', 'Solo']}
        travellers="1 traveller"
      />
    );

    expect(container).toHaveTextContent('Tokyo, Kyoto & Osaka');
    expect(container).toHaveTextContent('5-day itinerary · Mid May · Solo');
    expect(container).toHaveTextContent('LENGTH5 days');
    expect(container).toHaveTextContent('TRAVELLERS1 traveller');
    expect(container).toHaveTextContent('ARRIVEHaneda (HND) · 10:30 am');
    // no departure was given
    expect(container).not.toHaveTextContent('DEPART');
    expect(container).toHaveTextContent('Five easy days.');
    expect(container).toHaveTextContent('DAY 1TokyoArrival');
    expect(container).toHaveTextContent(
      'EVENINGShinjukuOmoide YokochoSmall bars.'
    );
    expect(container).toHaveTextContent('Travel tipsCash: Carry some.');
    expect(container).toHaveTextContent('Page 1 of 2');
  });

  it('shows day trips, how to get there and the nearest stations', () => {
    const [day] = ITINERARY.days;
    const { container } = render(
      <TripPdfComponent
        {...BASE}
        itinerary={{
          ...ITINERARY,
          days: [
            {
              ...day,
              dayTrip: 'Kamakura',
              slots: [
                {
                  ...day.slots[0],
                  travel: 'JR Yokosuka Line to Kamakura, about an hour.',
                  items: [
                    { ...day.slots[0].items[0], station: 'Kamakura (JR)' },
                  ],
                },
              ],
            },
          ],
        }}
      />
    );

    expect(container).toHaveTextContent('Day trip to Kamakura from Tokyo');
    expect(container).toHaveTextContent(
      'Getting there: JR Yokosuka Line to Kamakura, about an hour.'
    );
    expect(container).toHaveTextContent('Station: Kamakura (JR)');
  });

  it('renders an older markdown itinerary without the markdown symbols', () => {
    const { container } = render(
      <TripPdfComponent
        {...BASE}
        tripDetails={'### **Day 1**\n*   **9:00 AM:** Senso-ji\n---'}
      />
    );

    expect(container).toHaveTextContent('Day 1');
    expect(container).toHaveTextContent('•9:00 AM: Senso-ji');
    expect(container).not.toHaveTextContent(/\*\*|###|---/);
  });
});
