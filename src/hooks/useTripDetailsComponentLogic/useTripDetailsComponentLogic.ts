import { useAuth, useUser } from '@clerk/clerk-react';
import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { RefObject, useEffect, useRef, useState } from 'react';
import { useFormContext, UseFormGetValues } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

import postSaveTrip, { postSaveTripReqInterface } from '../../api/postSaveTrip';
import putUpdateTrip from '../../api/putUpdateTrip';
import { PENDING_TRIP_STORAGE_KEY } from '../../constants';
import {
  cleanItineraryAtom,
  hasTripAtom,
  itineraryAtom,
  savedTripAtom,
  tripDetailsAtom,
} from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import buildTripProfile from '../../utils/buildTripProfile/buildTripProfile';
import { formatTripTime } from '../../utils/tripTime/tripTime';
import useSnackbar from '../useSnackbar/useSnackbar';

interface UseTripPlannerPageLogicParamsInterface {
  getMainFormValues: UseFormGetValues<TravelFormInterface>;
}
interface UseTripPlannerPageLogicReturnInterface {
  isSignedIn: boolean;
  isSaving: boolean;
  /** saves the trip as a new one in the saved list */
  saveTrip: () => Promise<void>;
  /** true when the trip on screen was opened from the saved list */
  isSavedTrip: boolean;
  /** true while the saved trip matches what's on screen */
  hasNoChanges: boolean;
  /** updates the saved trip on screen in place */
  saveChanges: () => Promise<void>;
  tripDetailsRef: RefObject<HTMLDivElement | null>;
  loginAndSave: () => void;
}

const useTripDetailsComponentLogic = ({
  getMainFormValues,
}: UseTripPlannerPageLogicParamsInterface): UseTripPlannerPageLogicReturnInterface => {
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const { isSignedIn } = useUser();
  const { openSnackbar } = useSnackbar();
  const queryClient = useQueryClient();
  const tripDetailsRef = useRef<HTMLDivElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  // a ref as well as state, so a fast double click can't start two saves
  const isSavingRef = useRef(false);

  const tripDetails = useAtomValue(tripDetailsAtom);
  const itinerary = useAtomValue(itineraryAtom);
  const hasTrip = useAtomValue(hasTripAtom);
  const [savedTrip, setSavedTrip] = useAtom(savedTripAtom);
  const setCleanItinerary = useSetAtom(cleanItineraryAtom);
  // only structured trips can be updated; older markdown ones save as new
  const isSavedTrip = !!savedTrip && !!itinerary;

  const { getValues: getTripDetailsValues, reset: resetTripDetails } =
    useFormContext();

  /** the save request, with times kept exactly as the user picked them */
  const buildSaveTripRequest = (
    markdown: string | undefined
  ): postSaveTripReqInterface => {
    if (itinerary) {
      return { profile: buildTripProfile(getMainFormValues()), itinerary };
    }

    const {
      destinations,
      lengthOfTrip,
      arrivalAirport,
      departureAirport,
      timeOfArrival,
      timeOfDeparture,
    } = getMainFormValues();

    return {
      destinations,
      lengthOfTrip,
      arrivalAirport: arrivalAirport ?? undefined,
      departureAirport: departureAirport ?? undefined,
      timeOfArrival: formatTripTime(timeOfArrival),
      timeOfDeparture: formatTripTime(timeOfDeparture),
      tripDetails: markdown ?? '',
    };
  };

  const saveTrip = async () => {
    if (isSavingRef.current) {
      return;
    }

    const { tripDetails: tripDetailsFormValue } = getTripDetailsValues();

    if (!itinerary && !tripDetailsFormValue?.trim()) {
      openSnackbar({
        severity: 'error',
        description: 'Your itinerary is empty. Add some details before saving.',
      });
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    try {
      const token = await getToken();
      await postSaveTrip(buildSaveTripRequest(tripDetailsFormValue), token);
      setCleanItinerary(itinerary);
      navigate('/trips');
    } catch (error) {
      openSnackbar({
        severity: 'error',
        description: 'There was an error saving your trip. Please try again.',
      });
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  const saveChanges = async () => {
    if (isSavingRef.current || !savedTrip || !itinerary) {
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    try {
      const token = await getToken();
      await putUpdateTrip(
        savedTrip.id,
        { profile: buildTripProfile(getMainFormValues()), itinerary },
        token
      );
      setSavedTrip({ id: savedTrip.id, itinerary });
      setCleanItinerary(itinerary);
      await queryClient.invalidateQueries({ queryKey: ['savedTrips'] });
      openSnackbar({ severity: 'success', description: 'Changes saved.' });
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 403 || status === 404) {
        // deleted, or not this user's: the button goes back to Save trip
        setSavedTrip(null);
        openSnackbar({
          severity: 'error',
          description:
            'This trip is no longer in your saved trips. Save it as a new trip instead.',
        });
      } else {
        openSnackbar({
          severity: 'error',
          description:
            'There was an error saving your changes. Please try again.',
        });
      }
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  /** stores the trip so it can be saved once the user has logged in */
  const loginAndSave = () => {
    const { tripDetails: tripDetailsFormValue } = getTripDetailsValues();

    sessionStorage.setItem(
      PENDING_TRIP_STORAGE_KEY,
      JSON.stringify(buildSaveTripRequest(tripDetailsFormValue))
    );
    // saved once they've logged in, so nothing is left to lose
    setCleanItinerary(itinerary);
    navigate('/login');
  };

  /** to prepopulate the editable markdown of an older trip */
  useEffect(() => {
    if (tripDetails && tripDetailsRef.current) {
      resetTripDetails({ tripDetails });
    }
  }, [resetTripDetails, tripDetails]);

  /** back to the top, where the trip summary sits above the itinerary */
  useEffect(() => {
    if (hasTrip && tripDetailsRef.current) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [hasTrip, itinerary, tripDetails]);

  return {
    isSignedIn: isSignedIn ?? false,
    isSaving,
    saveTrip,
    isSavedTrip,
    hasNoChanges: isSavedTrip && savedTrip?.itinerary === itinerary,
    saveChanges,
    tripDetailsRef,
    loginAndSave,
  };
};

export default useTripDetailsComponentLogic;
