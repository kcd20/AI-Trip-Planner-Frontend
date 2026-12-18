import { AxiosError, AxiosHeaders, CanceledError } from 'axios';
import { describe, expect, it } from 'vitest';

import { GENERATE_TRIP_ERROR_MESSAGES } from '../../utils/getGenerateTripErrorMessage/getGenerateTripErrorMessage';

import { getRefineErrorMessage, REFINE_ERROR_MESSAGES } from './useRefineDay';

const withStatus = (status: number) =>
  new AxiosError('failed', String(status), undefined, undefined, {
    status,
    statusText: '',
    data: {},
    headers: {},
    config: { headers: new AxiosHeaders() },
  });

describe('getRefineErrorMessage', () => {
  it('says nothing when the user stopped it', () => {
    expect(getRefineErrorMessage(new CanceledError())).toBeNull();
  });

  it('explains timeouts and lost connections', () => {
    expect(getRefineErrorMessage(new AxiosError('slow', 'ECONNABORTED'))).toBe(
      REFINE_ERROR_MESSAGES.timeout
    );
    expect(
      getRefineErrorMessage(new AxiosError('offline', 'ERR_NETWORK'))
    ).toBe(GENERATE_TRIP_ERROR_MESSAGES.network);
  });

  it('uses the planner messages for a busy or confused AI', () => {
    expect(getRefineErrorMessage(withStatus(429))).toBe(
      GENERATE_TRIP_ERROR_MESSAGES.rateLimited
    );
    expect(getRefineErrorMessage(withStatus(502))).toBe(
      GENERATE_TRIP_ERROR_MESSAGES.unreadable
    );
    expect(getRefineErrorMessage(withStatus(503))).toBe(
      GENERATE_TRIP_ERROR_MESSAGES.overloaded
    );
  });

  it('falls back to a general message', () => {
    expect(getRefineErrorMessage(withStatus(400))).toBe(
      REFINE_ERROR_MESSAGES.generic
    );
    expect(getRefineErrorMessage(new Error('boom'))).toBe(
      REFINE_ERROR_MESSAGES.generic
    );
  });
});
