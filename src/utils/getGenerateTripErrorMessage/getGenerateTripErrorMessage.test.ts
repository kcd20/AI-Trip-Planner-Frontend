import { AxiosError, AxiosHeaders, CanceledError } from 'axios';
import { describe, expect, it } from 'vitest';

import getGenerateTripErrorMessage, {
  GENERATE_TRIP_ERROR_MESSAGES,
} from './getGenerateTripErrorMessage';

const responseError = (status: number): AxiosError =>
  new AxiosError('Request failed', 'ERR_BAD_RESPONSE', undefined, undefined, {
    status,
    statusText: '',
    data: {},
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe('getGenerateTripErrorMessage', () => {
  it('returns null when the request was cancelled', () => {
    expect(getGenerateTripErrorMessage(new CanceledError())).toBeNull();
  });

  it('returns the timeout message when the request timed out', () => {
    expect(
      getGenerateTripErrorMessage(new AxiosError('timeout', 'ECONNABORTED'))
    ).toBe(GENERATE_TRIP_ERROR_MESSAGES.timeout);
    expect(
      getGenerateTripErrorMessage(new AxiosError('timeout', 'ETIMEDOUT'))
    ).toBe(GENERATE_TRIP_ERROR_MESSAGES.timeout);
  });

  it('returns the network message when there is no response', () => {
    expect(
      getGenerateTripErrorMessage(
        new AxiosError('Network Error', 'ERR_NETWORK')
      )
    ).toBe(GENERATE_TRIP_ERROR_MESSAGES.network);
  });

  it('returns the rate limited message for a 429', () => {
    expect(getGenerateTripErrorMessage(responseError(429))).toBe(
      GENERATE_TRIP_ERROR_MESSAGES.rateLimited
    );
  });

  it('returns the unreadable itinerary message for a 502', () => {
    expect(getGenerateTripErrorMessage(responseError(502))).toBe(
      GENERATE_TRIP_ERROR_MESSAGES.unreadable
    );
  });

  it('returns the overloaded message for a 503', () => {
    expect(getGenerateTripErrorMessage(responseError(503))).toBe(
      GENERATE_TRIP_ERROR_MESSAGES.overloaded
    );
  });

  it('returns the generic message for other statuses and errors', () => {
    expect(getGenerateTripErrorMessage(responseError(500))).toBe(
      GENERATE_TRIP_ERROR_MESSAGES.generic
    );
    expect(getGenerateTripErrorMessage(new Error('boom'))).toBe(
      GENERATE_TRIP_ERROR_MESSAGES.generic
    );
  });
});
