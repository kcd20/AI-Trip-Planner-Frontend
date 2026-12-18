import { useAuth } from '@clerk/clerk-react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { AxiosError, AxiosHeaders, CanceledError } from 'axios';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat'; // Import the plugin
import { useLocation } from 'react-router-dom';
import { Mock, vi } from 'vitest';

import getTrip from '../../api/getTrip';
import postGenerateTrip from '../../api/postGenerateTrip';
import { TIME_DISPLAY_FORMAT } from '../../constants';
import {
  disableActionsAtom,
  disableFormAtom,
  modalPropsAtom,
  openModalAtom,
  itineraryAtom,
  savedTripAtom,
  tripDetailsAtom,
} from '../../store/atoms';
import { GENERATE_TRIP_ERROR_MESSAGES } from '../../utils/getGenerateTripErrorMessage/getGenerateTripErrorMessage';
import useSnackbar from '../useSnackbar/useSnackbar';

import useFormMapDisplayComponentLogic from './useFormMapDisplayComponentLogic';

// Extend dayjs with customParseFormat plugin
dayjs.extend(customParseFormat);

// Mock external dependencies
vi.mock('react-router-dom', () => ({
  useLocation: vi.fn(),
}));

vi.mock('../../api/getTrip', () => ({
  default: vi.fn(),
}));

vi.mock('../../api/postGenerateTrip', () => ({
  default: vi.fn(),
}));

vi.mock('../useSnackbar/useSnackbar', () => ({
  default: vi.fn(() => ({
    openSnackbar: vi.fn(),
  })),
}));

const mockGetToken = vi.fn(() => Promise.resolve('mock-token'));
vi.mock('@clerk/clerk-react', () => ({
  useAuth: vi.fn(() => ({
    getToken: mockGetToken,
  })),
}));

const mockSetDisableActions = vi.fn();
const mockSetDisableForm = vi.fn();
const mockSetOpenModal = vi.fn();
const mockSetModalProps = vi.fn();
const mockSetTripDetails = vi.fn();
const mockSetItinerary = vi.fn();
const mockSetSavedTrip = vi.fn();

const MOCK_ITINERARY = {
  overview: 'A quick trip.',
  days: [
    {
      id: 'd1',
      dayNumber: 1,
      prefecture: 'Osaka',
      title: 'Food and castles',
      slots: [],
    },
  ],
  tips: [],
};

vi.mock('jotai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('jotai')>();
  return {
    ...actual,
    useSetAtom: vi.fn((atom) => {
      if (atom === disableActionsAtom) {
        return mockSetDisableActions;
      }
      if (atom === disableFormAtom) {
        return mockSetDisableForm;
      }
      if (atom === openModalAtom) {
        return mockSetOpenModal;
      }
      if (atom === modalPropsAtom) {
        return mockSetModalProps;
      }
      if (atom === tripDetailsAtom) {
        return mockSetTripDetails;
      }
      if (atom === itineraryAtom) {
        return mockSetItinerary;
      }
      if (atom === savedTripAtom) {
        return mockSetSavedTrip;
      }
      return vi.fn(); // Fallback for any unhandled atom
    }),
  };
});

describe('useFormMapDisplayComponentLogic', () => {
  const mockGetMainFormValues = vi.fn();
  const mockResetMainForm = vi.fn();
  const mockResetTripDetails = vi.fn();

  const scrollToSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

  beforeEach(() => {
    vi.clearAllMocks();
    scrollToSpy.mockClear();

    (useSnackbar as Mock).mockReturnValue({
      openSnackbar: vi.fn(),
    });
    (useLocation as Mock).mockReturnValue({ state: undefined }); // Default no state
  });

  describe('onClickGenerateTrip', () => {
    it('should call API with correct data and update state on success', async () => {
      const mockFormData = {
        destinations: ['Tokyo'],
        lengthOfTrip: 5,
        arrivalAirport: 'Kansai International Airport (KIX)',
        departureAirport: 'Narita International Airport (NRT)',
        timeOfArrival: dayjs('2025-07-01T10:00:00'),
        timeOfDeparture: dayjs('2025-07-06T15:00:00'),
      };
      mockGetMainFormValues.mockReturnValue(mockFormData);
      (postGenerateTrip as Mock).mockResolvedValue(MOCK_ITINERARY);

      const { result } = renderHook(() =>
        useFormMapDisplayComponentLogic({
          getMainFormValues: mockGetMainFormValues,
          resetMainForm: mockResetMainForm,
          resetTripDetails: mockResetTripDetails,
        })
      );

      await result.current.onClickGenerateTrip();

      expect(mockSetDisableActions).toHaveBeenCalledWith(true);

      expect(postGenerateTrip).toHaveBeenCalledWith(
        {
          destinations: ['Tokyo'],
          lengthOfTrip: 5,
          arrivalAirport: 'Kansai International Airport (KIX)',
          departureAirport: 'Narita International Airport (NRT)',
          timeOfArrival: dayjs('2025-07-01T10:00:00').format(
            TIME_DISPLAY_FORMAT
          ),
          timeOfDeparture: dayjs('2025-07-06T15:00:00').format(
            TIME_DISPLAY_FORMAT
          ),
        },
        expect.any(AbortSignal)
      );

      expect(mockSetItinerary).toHaveBeenCalledWith(MOCK_ITINERARY);
      expect(mockSetTripDetails).toHaveBeenCalledWith('');
      // a fresh itinerary is a new trip, not an edit of a saved one
      expect(mockSetSavedTrip).toHaveBeenCalledWith(null);
      expect(mockSetDisableForm).toHaveBeenCalledWith(true);

      expect(mockSetDisableActions).toHaveBeenCalledWith(false);
    });

    it('should handle API error and show snackbar', async () => {
      const mockFormData = {
        destinations: ['Tokyo'],
        lengthOfTrip: 5,
        arrivalAirport: 'Kansai International Airport (KIX)',
        departureAirport: 'Narita International Airport (NRT)',
      };
      const errorMessage = 'Network Error';

      mockGetMainFormValues.mockReturnValue(mockFormData);
      (postGenerateTrip as Mock).mockRejectedValue(new Error(errorMessage));

      const { result } = renderHook(() =>
        useFormMapDisplayComponentLogic({
          getMainFormValues: mockGetMainFormValues,
          resetMainForm: mockResetMainForm,
          resetTripDetails: mockResetTripDetails,
        })
      );

      await result.current.onClickGenerateTrip();

      expect(mockSetDisableActions).toHaveBeenCalledWith(true);
      expect(postGenerateTrip).toHaveBeenCalledTimes(1);
      expect(useSnackbar().openSnackbar).toHaveBeenCalledWith({
        severity: 'error',
        description:
          'There was an error generating your trip. Please try again.',
      });
      expect(mockSetTripDetails).not.toHaveBeenCalled();
      expect(mockSetItinerary).not.toHaveBeenCalled();
      expect(mockSetDisableForm).not.toHaveBeenCalledWith(true);

      expect(mockSetDisableActions).toHaveBeenCalledWith(false);
    });

    it('should show the rate limited message when the backend returns 429', async () => {
      mockGetMainFormValues.mockReturnValue({
        destinations: ['Tokyo'],
        lengthOfTrip: 5,
      });
      (postGenerateTrip as Mock).mockRejectedValue(
        new AxiosError(
          'Too Many Requests',
          'ERR_BAD_REQUEST',
          undefined,
          null,
          {
            status: 429,
            statusText: 'Too Many Requests',
            data: {},
            headers: {},
            config: { headers: new AxiosHeaders() },
          }
        )
      );

      const { result } = renderHook(() =>
        useFormMapDisplayComponentLogic({
          getMainFormValues: mockGetMainFormValues,
          resetMainForm: mockResetMainForm,
          resetTripDetails: mockResetTripDetails,
        })
      );

      await result.current.onClickGenerateTrip();

      expect(useSnackbar().openSnackbar).toHaveBeenCalledWith({
        severity: 'error',
        description: GENERATE_TRIP_ERROR_MESSAGES.rateLimited,
      });
    });

    it('should abort the request on cancel without showing an error', async () => {
      mockGetMainFormValues.mockReturnValue({
        destinations: ['Tokyo'],
        lengthOfTrip: 5,
      });
      (postGenerateTrip as Mock).mockImplementation(
        (_req, signal: AbortSignal) =>
          new Promise((_resolve, reject) => {
            signal.addEventListener('abort', () => reject(new CanceledError()));
          })
      );

      const { result } = renderHook(() =>
        useFormMapDisplayComponentLogic({
          getMainFormValues: mockGetMainFormValues,
          resetMainForm: mockResetMainForm,
          resetTripDetails: mockResetTripDetails,
        })
      );

      let generatePromise: Promise<void> = Promise.resolve();
      act(() => {
        generatePromise = result.current.onClickGenerateTrip();
      });
      act(() => {
        result.current.onClickCancel();
      });
      await generatePromise;

      const signal: AbortSignal = (postGenerateTrip as Mock).mock.calls[0][1];
      expect(signal.aborted).toBe(true);
      expect(useSnackbar().openSnackbar).not.toHaveBeenCalled();
      expect(mockSetTripDetails).not.toHaveBeenCalled();
      expect(mockSetDisableActions).toHaveBeenLastCalledWith(false);
    });

    it('should abort an in-flight request when unmounted', () => {
      mockGetMainFormValues.mockReturnValue({
        destinations: ['Tokyo'],
        lengthOfTrip: 5,
      });
      (postGenerateTrip as Mock).mockReturnValue(new Promise(() => {}));

      const { result, unmount } = renderHook(() =>
        useFormMapDisplayComponentLogic({
          getMainFormValues: mockGetMainFormValues,
          resetMainForm: mockResetMainForm,
          resetTripDetails: mockResetTripDetails,
        })
      );

      act(() => {
        result.current.onClickGenerateTrip();
      });
      unmount();

      const signal: AbortSignal = (postGenerateTrip as Mock).mock.calls[0][1];
      expect(signal.aborted).toBe(true);
    });
  });

  describe('onClickEdit', () => {
    it('should open modal with correct props and reset state on proceed', () => {
      const { result } = renderHook(() =>
        useFormMapDisplayComponentLogic({
          getMainFormValues: mockGetMainFormValues,
          resetMainForm: mockResetMainForm,
          resetTripDetails: mockResetTripDetails,
        })
      );

      result.current.onClickEdit();

      expect(mockSetModalProps).toHaveBeenCalledTimes(1);
      const modalProps = mockSetModalProps.mock.calls[0][0];
      expect(modalProps.description).toBe(
        'Editing your trip details will remove the generated itinerary.'
      );
      expect(modalProps.actionText).toBe('Proceed to edit?');
      expect(typeof modalProps.proceedAction).toBe('function');

      expect(mockSetOpenModal).toHaveBeenCalledWith(true);

      modalProps.proceedAction();

      expect(mockSetTripDetails).toHaveBeenCalledWith('');
      expect(mockSetItinerary).toHaveBeenCalledWith(null);
      expect(mockSetDisableForm).toHaveBeenCalledWith(false);
      expect(scrollToSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
      expect(mockSetOpenModal).toHaveBeenCalledWith(false);
    });
  });

  describe('useEffect for initial trip data fetch', () => {
    it('should not fetch data if state is undefined', () => {
      renderHook(() =>
        useFormMapDisplayComponentLogic({
          getMainFormValues: mockGetMainFormValues,
          resetMainForm: mockResetMainForm,
          resetTripDetails: mockResetTripDetails,
        })
      );

      expect(getTrip).not.toHaveBeenCalled();
      expect(useAuth().getToken).not.toHaveBeenCalled();
    });

    it('should fetch and set trip data if state is present', async () => {
      const tripId = 'trip-123';
      const mockTripData = {
        destinations: ['Osaka'],
        lengthOfTrip: 3,
        arrivalAirport: 'Kansai International Airport (KIX)',
        departureAirport: 'Narita International Airport (NRT)',
        timeOfArrival: '10:00 am',
        timeOfDeparture: '03:00 pm',
        tripDetails: 'Osaka itinerary',
      };

      (useLocation as Mock).mockReturnValue({ state: tripId });
      (getTrip as Mock).mockResolvedValue(mockTripData);

      renderHook(() =>
        useFormMapDisplayComponentLogic({
          getMainFormValues: mockGetMainFormValues,
          resetMainForm: mockResetMainForm,
          resetTripDetails: mockResetTripDetails,
        })
      );

      await waitFor(() => {
        expect(getTrip).toHaveBeenCalledWith(tripId, 'mock-token');
      });

      expect(mockSetDisableForm).toHaveBeenCalledWith(true);
      // an older trip: markdown, no structured itinerary
      expect(mockSetItinerary).toHaveBeenCalledWith(null);
      expect(mockSetTripDetails).toHaveBeenCalledWith(mockTripData.tripDetails);
      // markdown trips can't be updated in place
      expect(mockSetSavedTrip).toHaveBeenCalledWith(null);

      expect(mockResetMainForm).toHaveBeenCalledTimes(1);
      const resetMainFormArgs = mockResetMainForm.mock.calls[0][0];
      expect(resetMainFormArgs.destinations).toEqual(mockTripData.destinations);
      expect(resetMainFormArgs.lengthOfTrip).toBe(mockTripData.lengthOfTrip);
      expect(resetMainFormArgs.arrivalAirport).toBe(
        mockTripData.arrivalAirport
      );
      expect(resetMainFormArgs.departureAirport).toBe(
        mockTripData.departureAirport
      );

      const currentYearMonthDay = dayjs().format('YYYY-MM-DD');
      expect(dayjs(resetMainFormArgs.timeOfArrival).format('hh:mm a')).toBe(
        '10:00 am'
      );
      expect(dayjs(resetMainFormArgs.timeOfArrival).format('YYYY-MM-DD')).toBe(
        currentYearMonthDay
      );
      expect(dayjs(resetMainFormArgs.timeOfDeparture).format('hh:mm a')).toBe(
        '03:00 pm'
      );
      expect(
        dayjs(resetMainFormArgs.timeOfDeparture).format('YYYY-MM-DD')
      ).toBe(currentYearMonthDay);

      expect(mockResetTripDetails).toHaveBeenCalledWith({
        tripDetails: mockTripData.tripDetails,
      });
    });

    it('should load a structured saved trip into the itinerary', async () => {
      (useLocation as Mock).mockReturnValue({ state: 'trip-456' });
      (getTrip as Mock).mockResolvedValue({
        id: 'trip-456',
        destinations: ['Osaka'],
        lengthOfTrip: '1',
        profile: { destinations: ['Osaka'], lengthOfTrip: 1 },
        itinerary: MOCK_ITINERARY,
      });

      renderHook(() =>
        useFormMapDisplayComponentLogic({
          getMainFormValues: mockGetMainFormValues,
          resetMainForm: mockResetMainForm,
          resetTripDetails: mockResetTripDetails,
        })
      );

      await waitFor(() => {
        expect(mockSetItinerary).toHaveBeenCalledWith(MOCK_ITINERARY);
      });
      expect(mockSetSavedTrip).toHaveBeenCalledWith({
        id: 'trip-456',
        itinerary: MOCK_ITINERARY,
      });
      expect(mockSetTripDetails).toHaveBeenCalledWith('');
      expect(mockResetTripDetails).toHaveBeenCalledWith({
        tripDetails: undefined,
      });
    });

    it('should handle error during data fetch', async () => {
      const tripId = 'trip-error';
      const errorMessage = 'Failed to fetch trip';

      (useLocation as Mock).mockReturnValue({ state: tripId });
      (getTrip as Mock).mockRejectedValue(new Error(errorMessage));

      renderHook(() =>
        useFormMapDisplayComponentLogic({
          getMainFormValues: mockGetMainFormValues,
          resetMainForm: mockResetMainForm,
          resetTripDetails: mockResetTripDetails,
        })
      );

      await waitFor(() => {
        expect(mockGetToken).toHaveBeenCalledTimes(1);
      });

      expect(getTrip).toHaveBeenCalledWith(tripId, 'mock-token');
      expect(mockSetDisableForm).toHaveBeenCalledWith(false);
      expect(mockSetTripDetails).not.toHaveBeenCalled();
      expect(mockResetMainForm).not.toHaveBeenCalled();
      expect(mockResetTripDetails).not.toHaveBeenCalled();
    });
  });
});
