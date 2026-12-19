import { useAuth, useUser } from '@clerk/clerk-react';
import { useQueryClient } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { AxiosError, AxiosHeaders } from 'axios';
import dayjs from 'dayjs';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { useFormContext } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import postSaveTrip from '../../api/postSaveTrip';
import putUpdateTrip from '../../api/putUpdateTrip';
import useSnackbar from '../useSnackbar/useSnackbar';

import useTripDetailsComponentLogic from './useTripDetailsComponentLogic';

vi.mock('@clerk/clerk-react');
vi.mock('jotai');
vi.mock('react-hook-form');
vi.mock('react-router-dom');
vi.mock('@tanstack/react-query');
vi.mock('../../api/postSaveTrip');
vi.mock('../../api/putUpdateTrip');
vi.mock('../useSnackbar/useSnackbar');

describe('useTripDetailsComponentLogic', () => {
  const mockGetMainFormValues = vi.fn();
  const mockGetToken = vi.fn(() => Promise.resolve('mockToken'));
  const mockNavigate = vi.fn();
  const mockUseAtomValue = vi.fn();
  const mockGetTripDetailsValues = vi.fn();
  const mockResetTripDetails = vi.fn();
  const mockPostSaveTrip = vi.fn();
  const mockOpenSnackbar = vi.fn();
  const mockSetSavedTrip = vi.fn();
  const mockSetCleanItinerary = vi.fn();
  const mockInvalidateQueries = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    (useAtom as any).mockReturnValue([null, mockSetSavedTrip]);
    (useSetAtom as any).mockReturnValue(mockSetCleanItinerary);
    (useQueryClient as any).mockReturnValue({
      invalidateQueries: mockInvalidateQueries,
    });

    (useAuth as any).mockReturnValue({ getToken: mockGetToken });
    (useUser as any).mockReturnValue({ isSignedIn: true });
    (useNavigate as any).mockReturnValue(mockNavigate);
    (useAtomValue as any).mockReturnValue(mockUseAtomValue());
    (useFormContext as any).mockReturnValue({
      getValues: mockGetTripDetailsValues,
      reset: mockResetTripDetails,
    });
    (useSnackbar as any).mockReturnValue({ openSnackbar: mockOpenSnackbar });
    (postSaveTrip as any).mockImplementation(mockPostSaveTrip);
  });

  it('should return correct initial values when signed in', () => {
    const { result } = renderHook(() =>
      useTripDetailsComponentLogic({
        getMainFormValues: mockGetMainFormValues,
      })
    );
    expect(result.current.isSignedIn).toBe(true);
    expect(typeof result.current.saveTrip).toBe('function');
    expect(result.current.tripDetailsRef.current).toBeNull();
    expect(typeof result.current.loginAndSave).toBe('function');
  });

  it('should return isSignedIn as false when not signed in', () => {
    (useUser as any).mockReturnValue({ isSignedIn: false });
    const { result } = renderHook(() =>
      useTripDetailsComponentLogic({
        getMainFormValues: mockGetMainFormValues,
      })
    );
    expect(result.current.isSignedIn).toBe(false);
  });

  describe('saveTrip', () => {
    beforeEach(() => {
      mockGetMainFormValues.mockReturnValue({
        destinations: ['Tokyo'],
        lengthOfTrip: 5,
        arrivalAirport: 'Narita International Airport (NRT)',
        departureAirport: 'Narita International Airport (NRT)',
        // wall-clock times as picked in the time picker
        timeOfArrival: dayjs('2025-06-13T10:00:00'),
        timeOfDeparture: dayjs('2025-06-13T15:30:00'),
      });
      mockGetTripDetailsValues.mockReturnValue({
        tripDetails: 'Some trip details',
      });
    });

    it('should call postSaveTrip and navigate to /trips on success', async () => {
      const { result } = renderHook(() =>
        useTripDetailsComponentLogic({
          getMainFormValues: mockGetMainFormValues,
        })
      );

      await result.current.saveTrip();

      expect(mockGetToken).toHaveBeenCalled();
      expect(mockPostSaveTrip).toHaveBeenCalledWith(
        {
          destinations: ['Tokyo'],
          lengthOfTrip: 5,
          arrivalAirport: 'Narita International Airport (NRT)',
          departureAirport: 'Narita International Airport (NRT)',
          timeOfArrival: '10:00 am',
          timeOfDeparture: '03:30 pm',
          tripDetails: 'Some trip details',
        },
        'mockToken'
      );
      expect(mockNavigate).toHaveBeenCalledWith('/trips');
    });

    it('should save a structured trip as its profile and itinerary', async () => {
      const itinerary = { overview: 'A trip.', days: [], tips: [] };
      // every atom read returns the itinerary; only the itinerary atom matters here
      (useAtomValue as any).mockReturnValue(itinerary);
      // no markdown to check for structured trips
      mockGetTripDetailsValues.mockReturnValue({ tripDetails: undefined });

      const { result } = renderHook(() =>
        useTripDetailsComponentLogic({
          getMainFormValues: mockGetMainFormValues,
        })
      );

      await result.current.saveTrip();

      expect(mockPostSaveTrip).toHaveBeenCalledWith(
        {
          profile: {
            destinations: ['Tokyo'],
            lengthOfTrip: 5,
            arrivalAirport: 'Narita International Airport (NRT)',
            departureAirport: 'Narita International Airport (NRT)',
            timeOfArrival: '10:00 am',
            timeOfDeparture: '03:30 pm',
          },
          itinerary,
        },
        'mockToken'
      );
      expect(mockOpenSnackbar).not.toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith('/trips');
    });

    it('should call openSnackbar with error details if postSaveTrip fails', async () => {
      mockPostSaveTrip.mockRejectedValue(new Error('API error'));

      const { result } = renderHook(() =>
        useTripDetailsComponentLogic({
          getMainFormValues: mockGetMainFormValues,
        })
      );

      await result.current.saveTrip();

      expect(mockOpenSnackbar).toHaveBeenCalledWith({
        severity: 'error',
        description: 'There was an error saving your trip. Please try again.',
      });
      expect(mockNavigate).not.toHaveBeenCalledWith('/trips');
    });

    it('should show an error and not save if tripDetails is empty', async () => {
      mockGetTripDetailsValues.mockReturnValue({ tripDetails: '   ' });

      const { result } = renderHook(() =>
        useTripDetailsComponentLogic({
          getMainFormValues: mockGetMainFormValues,
        })
      );

      await result.current.saveTrip();

      expect(mockOpenSnackbar).toHaveBeenCalledWith({
        severity: 'error',
        description: 'Your itinerary is empty. Add some details before saving.',
      });
      expect(mockPostSaveTrip).not.toHaveBeenCalled();
    });

    it('should only save once when clicked twice quickly', async () => {
      let resolveSave: () => void = () => {};
      mockPostSaveTrip.mockReturnValue(
        new Promise<void>((resolve) => {
          resolveSave = resolve;
        })
      );

      const { result } = renderHook(() =>
        useTripDetailsComponentLogic({
          getMainFormValues: mockGetMainFormValues,
        })
      );

      let firstSave: Promise<void> = Promise.resolve();
      act(() => {
        firstSave = result.current.saveTrip();
        result.current.saveTrip();
      });
      await waitFor(() => expect(result.current.isSaving).toBe(true));

      await act(async () => {
        resolveSave();
        await firstSave;
      });

      expect(mockPostSaveTrip).toHaveBeenCalledTimes(1);
      expect(result.current.isSaving).toBe(false);
    });
  });

  describe('saveChanges', () => {
    const itinerary = { overview: 'A trip.', days: [], tips: [] };
    const editedItinerary = { overview: 'An edited trip.', days: [], tips: [] };

    const renderSavedTrip = (onScreen = editedItinerary) => {
      (useAtomValue as any).mockReturnValue(onScreen);
      (useAtom as any).mockReturnValue([
        { id: 'trip-1', itinerary },
        mockSetSavedTrip,
      ]);
      return renderHook(() =>
        useTripDetailsComponentLogic({
          getMainFormValues: mockGetMainFormValues,
        })
      );
    };

    beforeEach(() => {
      mockGetMainFormValues.mockReturnValue({
        destinations: ['Tokyo'],
        lengthOfTrip: 5,
      });
    });

    it('is not a saved trip when the trip was not opened from the list', () => {
      (useAtomValue as any).mockReturnValue(itinerary);
      const { result } = renderHook(() =>
        useTripDetailsComponentLogic({
          getMainFormValues: mockGetMainFormValues,
        })
      );
      expect(result.current.isSavedTrip).toBe(false);
      expect(result.current.hasNoChanges).toBe(false);
    });

    it('has no changes while the saved itinerary is on screen', () => {
      const { result } = renderSavedTrip(itinerary);
      expect(result.current.isSavedTrip).toBe(true);
      expect(result.current.hasNoChanges).toBe(true);
    });

    it('updates the saved trip in place and stays on the page', async () => {
      const { result } = renderSavedTrip();
      expect(result.current.hasNoChanges).toBe(false);

      await act(() => result.current.saveChanges());

      expect(putUpdateTrip).toHaveBeenCalledWith(
        'trip-1',
        {
          profile: { destinations: ['Tokyo'], lengthOfTrip: 5 },
          itinerary: editedItinerary,
        },
        'mockToken'
      );
      expect(mockSetSavedTrip).toHaveBeenCalledWith({
        id: 'trip-1',
        itinerary: editedItinerary,
      });
      // nothing left unsaved
      expect(mockSetCleanItinerary).toHaveBeenCalledWith(editedItinerary);
      expect(mockInvalidateQueries).toHaveBeenCalledWith({
        queryKey: ['savedTrips'],
      });
      expect(mockOpenSnackbar).toHaveBeenCalledWith({
        severity: 'success',
        description: 'Changes saved.',
      });
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('forgets the saved trip when it no longer exists', async () => {
      (putUpdateTrip as any).mockRejectedValue(
        new AxiosError('Not found', '404', undefined, undefined, {
          status: 404,
          statusText: 'Not Found',
          data: 'Trip not found',
          headers: {},
          config: { headers: new AxiosHeaders() },
        })
      );
      const { result } = renderSavedTrip();

      await act(() => result.current.saveChanges());

      expect(mockSetSavedTrip).toHaveBeenCalledWith(null);
      expect(mockOpenSnackbar).toHaveBeenCalledWith({
        severity: 'error',
        description:
          'This trip is no longer in your saved trips. Save it as a new trip instead.',
      });
    });

    it('keeps the saved trip when saving fails for another reason', async () => {
      (putUpdateTrip as any).mockRejectedValue(new Error('Network Error'));
      const { result } = renderSavedTrip();

      await act(() => result.current.saveChanges());

      expect(mockSetSavedTrip).not.toHaveBeenCalled();
      expect(mockOpenSnackbar).toHaveBeenCalledWith({
        severity: 'error',
        description:
          'There was an error saving your changes. Please try again.',
      });
    });
  });

  describe('loginAndSave', () => {
    beforeEach(() => {
      Object.defineProperty(window, 'sessionStorage', {
        value: {
          setItem: vi.fn(),
          getItem: vi.fn(),
          clear: vi.fn(),
        },
        writable: true,
      });

      mockGetMainFormValues.mockReturnValue({
        destinations: ['Tokyo'],
        lengthOfTrip: 5,
        arrivalAirport: 'Narita International Airport (NRT)',
        departureAirport: 'Narita International Airport (NRT)',
        // wall-clock times as picked in the time picker
        timeOfArrival: dayjs('2025-06-13T10:00:00'),
        timeOfDeparture: dayjs('2025-06-13T15:30:00'),
      });
      mockGetTripDetailsValues.mockReturnValue({
        tripDetails: 'A great trip to Japan',
      });
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should store trip details in session storage and navigate to /login', () => {
      const { result } = renderHook(() =>
        useTripDetailsComponentLogic({
          getMainFormValues: mockGetMainFormValues,
        })
      );

      result.current.loginAndSave();

      expect(window.sessionStorage.setItem).toHaveBeenCalledWith(
        'savedTrip',
        JSON.stringify({
          destinations: ['Tokyo'],
          lengthOfTrip: 5,
          arrivalAirport: 'Narita International Airport (NRT)',
          departureAirport: 'Narita International Airport (NRT)',
          timeOfArrival: '10:00 am',
          timeOfDeparture: '03:30 pm',
          tripDetails: 'A great trip to Japan',
        })
      );
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
  });
});
