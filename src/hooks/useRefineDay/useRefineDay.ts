import axios from 'axios';
import { useStore } from 'jotai';
import { useCallback, useEffect, useRef, useState } from 'react';

import postRefineTrip from '../../api/postRefineTrip';
import { itineraryAtom } from '../../store/atoms';
import { SlotPeriod, TripProfile } from '../../types/TripItinerary';
import { replaceDay } from '../../utils/editItinerary/editItinerary';
import { GENERATE_TRIP_ERROR_MESSAGES } from '../../utils/getGenerateTripErrorMessage/getGenerateTripErrorMessage';
import useItineraryEditor from '../useItineraryEditor/useItineraryEditor';

export const REFINE_ERROR_MESSAGES = {
  timeout: 'That took too long. Please try again.',
  generic: 'Couldn’t change this day. Please try again.',
} as const;

/** a message for the user, or null when they cancelled */
export const getRefineErrorMessage = (error: unknown): string | null => {
  if (axios.isCancel(error)) {
    return null;
  }
  if (!axios.isAxiosError(error)) {
    return REFINE_ERROR_MESSAGES.generic;
  }
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return REFINE_ERROR_MESSAGES.timeout;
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
      return REFINE_ERROR_MESSAGES.generic;
  }
};

export interface RefineDayParams {
  dayId: string;
  dayNumber: number;
  period?: SlotPeriod;
  request: string;
}

interface UseRefineDayReturnInterface {
  /** resolves true once the day has been changed */
  refineDay: (params: RefineDayParams) => Promise<boolean>;
  cancel: () => void;
  isRefining: boolean;
  error: string | null;
  clearError: () => void;
}

/** asks the AI to rework a day, then applies it as one undoable edit */
const useRefineDay = (
  getProfile: () => TripProfile
): UseRefineDayReturnInterface => {
  const store = useStore();
  const { edit } = useItineraryEditor();
  const [isRefining, setIsRefining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const refineDay = async ({
    dayId,
    dayNumber,
    period,
    request,
  }: RefineDayParams) => {
    const itinerary = store.get(itineraryAtom);
    if (!itinerary || abortControllerRef.current) {
      return false;
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    setIsRefining(true);
    setError(null);
    try {
      const day = await postRefineTrip(
        {
          profile: getProfile(),
          itinerary,
          dayId,
          period,
          request: request.trim() || undefined,
        },
        abortController.signal
      );
      edit(
        (current) => replaceDay(current, { ...day, id: dayId }),
        `AI change to day ${dayNumber}`
      );
      return true;
    } catch (refineError) {
      setError(getRefineErrorMessage(refineError));
      return false;
    } finally {
      abortControllerRef.current = null;
      setIsRefining(false);
    }
  };

  const cancel = useCallback(() => abortControllerRef.current?.abort(), []);

  /** stop waiting if the day goes away, e.g. the user leaves the page */
  useEffect(() => () => abortControllerRef.current?.abort(), []);

  return {
    refineDay,
    cancel,
    isRefining,
    error,
    clearError: () => setError(null),
  };
};

export default useRefineDay;
