import axios from 'axios';
import { Mock, vi } from 'vitest';

import postGenerateTrip from './postGenerateTrip';

vi.mock('axios');

const PROFILE = { destinations: ['Tokyo'], lengthOfTrip: 2 };

describe('postGenerateTrip', () => {
  it('sends the profile and returns the itinerary', async () => {
    const itinerary = { overview: 'A trip.', days: [], tips: [] };
    (axios.post as Mock).mockResolvedValue({ data: { itinerary } });

    await expect(postGenerateTrip(PROFILE)).resolves.toBe(itinerary);
    expect(axios.post).toHaveBeenCalledWith(
      expect.stringMatching(/\/generate$/),
      { profile: PROFILE },
      expect.objectContaining({ timeout: 90000 })
    );
  });

  it('throws when the response has no itinerary', async () => {
    // e.g. an older backend that still returns markdown
    (axios.post as Mock).mockResolvedValue({ data: '## Day 1' });

    await expect(postGenerateTrip(PROFILE)).rejects.toThrow(
      'unexpected response'
    );
  });
});
