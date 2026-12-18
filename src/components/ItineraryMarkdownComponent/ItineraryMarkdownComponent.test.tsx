import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import ItineraryMarkdownComponent from './ItineraryMarkdownComponent';

const itinerary = `### **Day 1: Arrival in Tokyo**
*   **10:00 AM:** Arrive at HND.
*   **3:00 PM:** Shibuya Crossing.

---

Enjoy your trip!`;

describe('ItineraryMarkdownComponent', () => {
  it('renders headings, list items and bold text without markdown symbols', () => {
    render(<ItineraryMarkdownComponent markdown={itinerary} />);

    expect(
      screen.getByRole('heading', { name: 'Day 1: Arrival in Tokyo' })
    ).toBeInTheDocument();

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('10:00 AM: Arrive at HND.');
    expect(screen.getByText('10:00 AM:').tagName).toBe('STRONG');

    expect(screen.getByRole('separator')).toBeInTheDocument();
    expect(screen.getByText('Enjoy your trip!')).toBeInTheDocument();
    expect(screen.queryByText(/\*\*|###/)).not.toBeInTheDocument();
  });

  it('does not render raw HTML from the model output', () => {
    render(
      <ItineraryMarkdownComponent markdown='<img src="x" onerror="alert(1)">' />
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
