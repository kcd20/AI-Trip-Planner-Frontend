import { useAuth } from '@clerk/clerk-react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { ReactNode, StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import postSaveTrip from '../../api/postSaveTrip';
import { PENDING_TRIP_STORAGE_KEY } from '../../constants';
import useLoader from '../useLoader/useLoader';
import useSnackbar from '../useSnackbar/useSnackbar';

import useSavePendingTrip from './useSavePendingTrip';

vi.mock('@clerk/clerk-react', () => ({ useAuth: vi.fn() }));
vi.mock('../../api/postSaveTrip', () => ({ default: vi.fn() }));
vi.mock('../useLoader/useLoader', () => ({ default: vi.fn() }));
vi.mock('../useSnackbar/useSnackbar', () => ({ default: vi.fn() }));

const pendingTrip = {
  destinations: ['Tokyo'],
  lengthOfTrip: '5',
  arrivalAirport: 'Narita International Airport (NRT)',
  timeOfArrival: '10:00 am',
  timeOfDeparture: '03:30 pm',
  tripDetails: 'Some details',
};

describe('useSavePendingTrip', () => {
  const mockOpenSnackbar = vi.fn();
  let queryClient: QueryClient;

  const wrapper = ({ children }: { children: ReactNode }) => (
    <StrictMode>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </StrictMode>
  );

  beforeEach(() => {
    queryClient = new QueryClient();
    (useAuth as any).mockReturnValue({
      getToken: vi.fn(() => Promise.resolve('mock-token')),
    });
    (useLoader as any).mockReturnValue({
      openLoader: vi.fn(),
      closeLoader: vi.fn(),
    });
    (useSnackbar as any).mockReturnValue({ openSnackbar: mockOpenSnackbar });
  });

  afterEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it('does nothing when there is no pending trip', () => {
    const { result } = renderHook(() => useSavePendingTrip(), { wrapper });

    expect(result.current.isSavingPendingTrip).toBe(false);
    expect(postSaveTrip).not.toHaveBeenCalled();
  });

  it('saves the pending trip exactly once, even in StrictMode', async () => {
    sessionStorage.setItem(
      PENDING_TRIP_STORAGE_KEY,
      JSON.stringify(pendingTrip)
    );
    (postSaveTrip as any).mockResolvedValue(undefined);
    const invalidateSpy = vi.spyOn(queryClient, 'invalidateQueries');

    const { result, rerender } = renderHook(() => useSavePendingTrip(), {
      wrapper,
    });

    expect(result.current.isSavingPendingTrip).toBe(true);
    rerender();

    await waitFor(() => expect(result.current.isSavingPendingTrip).toBe(false));

    expect(postSaveTrip).toHaveBeenCalledTimes(1);
    expect(postSaveTrip).toHaveBeenCalledWith(pendingTrip, 'mock-token');
    expect(sessionStorage.getItem(PENDING_TRIP_STORAGE_KEY)).toBeNull();
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['savedTrips'] });
  });

  it('does not retry, restores the trip and shows an error when saving fails', async () => {
    sessionStorage.setItem(
      PENDING_TRIP_STORAGE_KEY,
      JSON.stringify(pendingTrip)
    );
    (postSaveTrip as any).mockRejectedValue(new Error('Network Error'));

    const { result } = renderHook(() => useSavePendingTrip(), { wrapper });

    await waitFor(() => expect(result.current.isSavingPendingTrip).toBe(false));

    expect(postSaveTrip).toHaveBeenCalledTimes(1);
    expect(
      JSON.parse(sessionStorage.getItem(PENDING_TRIP_STORAGE_KEY) ?? '')
    ).toEqual(pendingTrip);
    expect(mockOpenSnackbar).toHaveBeenCalledWith({
      severity: 'error',
      description: "We couldn't save your trip. Refresh the page to try again.",
    });
  });

  it('drops a pending trip that cannot be parsed', async () => {
    sessionStorage.setItem(PENDING_TRIP_STORAGE_KEY, '{not json');

    const { result } = renderHook(() => useSavePendingTrip(), { wrapper });

    await waitFor(() => expect(result.current.isSavingPendingTrip).toBe(false));

    expect(postSaveTrip).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(PENDING_TRIP_STORAGE_KEY)).toBeNull();
  });
});
