import { useAuth, useUser } from '@clerk/clerk-react';
import { useAtomValue } from 'jotai';
import { RefObject, useEffect, useRef, useState } from 'react';
import { useFormContext, UseFormGetValues } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

import postSaveTrip, { postSaveTripReqInterface } from '../../api/postSaveTrip';
import { PENDING_TRIP_STORAGE_KEY } from '../../constants';
import { tripDetailsAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import { formatTripTime } from '../../utils/tripTime/tripTime';
import useSnackbar from '../useSnackbar/useSnackbar';

interface UseTripPlannerPageLogicParamsInterface {
  getMainFormValues: UseFormGetValues<TravelFormInterface>;
}
interface UseTripPlannerPageLogicReturnInterface {
  isSignedIn: boolean;
  isSaving: boolean;
  saveTrip: () => Promise<void>;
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
  const tripDetailsRef = useRef<HTMLDivElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  // a ref as well as state, so a fast double click can't start two saves
  const isSavingRef = useRef(false);

  const tripDetails = useAtomValue(tripDetailsAtom);

  const { getValues: getTripDetailsValues, reset: resetTripDetails } =
    useFormContext();

  /** the save request, with times kept exactly as the user picked them */
  const buildSaveTripRequest = (
    itinerary: string
  ): postSaveTripReqInterface => {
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
      tripDetails: itinerary,
    };
  };

  const saveTrip = async () => {
    if (isSavingRef.current) {
      return;
    }

    const { tripDetails: tripDetailsFormValue } = getTripDetailsValues();

    if (!tripDetailsFormValue?.trim()) {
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

  /** stores the trip so it can be saved once the user has logged in */
  const loginAndSave = () => {
    const { tripDetails: tripDetailsFormValue } = getTripDetailsValues();

    sessionStorage.setItem(
      PENDING_TRIP_STORAGE_KEY,
      JSON.stringify(buildSaveTripRequest(tripDetailsFormValue))
    );
    navigate('/login');
  };

  /** to prepopulate the trip details */
  useEffect(() => {
    if (tripDetails && tripDetailsRef.current) {
      resetTripDetails({ tripDetails });
    }
  }, [resetTripDetails, tripDetails]);

  /** to scroll to the trip details section */
  useEffect(() => {
    if (tripDetails && tripDetailsRef.current) {
      const targetPosition =
        tripDetailsRef.current.getBoundingClientRect().top +
        window.scrollY -
        20;
      setTimeout(() => {
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }, 500);
    }
  }, [tripDetails]);

  return {
    isSignedIn: isSignedIn ?? false,
    isSaving,
    saveTrip,
    tripDetailsRef,
    loginAndSave,
  };
};

export default useTripDetailsComponentLogic;
