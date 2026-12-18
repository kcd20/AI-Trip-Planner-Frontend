import axios from 'axios';

export const GENERATE_TRIP_ERROR_MESSAGES = {
  timeout:
    'Generating your trip took too long. Try fewer prefectures or a shorter trip.',
  rateLimited:
    'Lots of people are planning trips right now. Please wait a minute and try again.',
  overloaded: 'The AI is busy at the moment. Please try again shortly.',
  unreadable:
    "The AI returned an itinerary we couldn't read. Please try again.",
  network:
    "Couldn't reach the trip planner. Check your connection and try again.",
  generic: 'There was an error generating your trip. Please try again.',
} as const;

/**
 * Maps an error from postGenerateTrip to a message for the user.
 * Returns null when the request was cancelled by the user, since
 * that is not an error worth reporting.
 */
const getGenerateTripErrorMessage = (error: unknown): string | null => {
  if (axios.isCancel(error)) {
    return null;
  }

  if (!axios.isAxiosError(error)) {
    return GENERATE_TRIP_ERROR_MESSAGES.generic;
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return GENERATE_TRIP_ERROR_MESSAGES.timeout;
  }

  if (!error.response) {
    return GENERATE_TRIP_ERROR_MESSAGES.network;
  }

  switch (error.response.status) {
    case 429:
      return GENERATE_TRIP_ERROR_MESSAGES.rateLimited;
    case 502:
      return GENERATE_TRIP_ERROR_MESSAGES.unreadable;
    case 503:
      return GENERATE_TRIP_ERROR_MESSAGES.overloaded;
    default:
      return GENERATE_TRIP_ERROR_MESSAGES.generic;
  }
};

export default getGenerateTripErrorMessage;
