import { useAuth } from '@clerk/clerk-react';
import { useSetAtom, useStore } from 'jotai';
import { useCallback, useEffect, useRef } from 'react';
import { UseFormGetValues, UseFormReset } from 'react-hook-form';
import { useLocation } from 'react-router-dom';

import getTrip from '../../api/getTrip';
import postGenerateTrip from '../../api/postGenerateTrip';
import { REVIEW_STEP_INDEX } from '../../config/wizard/steps';
import { TRAVEL_FORM_DEFAULT_VALUES } from '../../constants';
import {
  cleanItineraryAtom,
  disableActionsAtom,
  disableFormAtom,
  hasUnsavedChangesAtom,
  itineraryAtom,
  modalPropsAtom,
  openModalAtom,
  savedTripAtom,
  tripDetailsAtom,
  wizardMaxStepAtom,
  wizardStepAtom,
} from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import buildTripProfile, {
  profileToFormValues,
} from '../../utils/buildTripProfile/buildTripProfile';
import getGenerateTripErrorMessage from '../../utils/getGenerateTripErrorMessage/getGenerateTripErrorMessage';
import { parseTripTime } from '../../utils/tripTime/tripTime';
import useSnackbar from '../useSnackbar/useSnackbar';

interface UseFormMapDisplayComponentLogicParamsInterface {
  getMainFormValues: UseFormGetValues<TravelFormInterface>;
  resetMainForm: UseFormReset<TravelFormInterface>;
  resetTripDetails: UseFormReset<{
    tripDetails?: string;
  }>;
}

interface UseFormMapDisplayComponentLogicReturnInterface {
  onClickEdit: () => void;
  onClickGenerateTrip: () => Promise<void>;
  onClickCancel: () => void;
}

const useFormMapDisplayComponentLogic = ({
  getMainFormValues,
  resetMainForm,
  resetTripDetails,
}: UseFormMapDisplayComponentLogicParamsInterface): UseFormMapDisplayComponentLogicReturnInterface => {
  const { openSnackbar } = useSnackbar();
  const { getToken } = useAuth();
  const { state } = useLocation();

  const setOpenModal = useSetAtom(openModalAtom);
  const setModalProps = useSetAtom(modalPropsAtom);
  const setDisableAction = useSetAtom(disableActionsAtom);
  const setDisableForm = useSetAtom(disableFormAtom);
  const setTripDetails = useSetAtom(tripDetailsAtom);
  const setItinerary = useSetAtom(itineraryAtom);
  const setCleanItinerary = useSetAtom(cleanItineraryAtom);
  const setSavedTrip = useSetAtom(savedTripAtom);
  const setWizardStep = useSetAtom(wizardStepAtom);
  const setWizardMaxStep = useSetAtom(wizardMaxStepAtom);
  const store = useStore();

  const abortControllerRef = useRef<AbortController | null>(null);

  const onClickGenerateTrip = async () => {
    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    setDisableAction(true);

    try {
      const itinerary = await postGenerateTrip(
        buildTripProfile(getMainFormValues()),
        abortController.signal
      );
      setTripDetails('');
      setItinerary(itinerary);
      setCleanItinerary(itinerary);
      // a new itinerary is a new trip, even if it began as a saved one
      setSavedTrip(null);
      setDisableForm(true);
    } catch (error) {
      const description = getGenerateTripErrorMessage(error);
      if (description) {
        openSnackbar({ severity: 'error', description });
      }
    } finally {
      abortControllerRef.current = null;
      setDisableAction(false);
    }
  };

  const onClickCancel = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  /** stop an in-flight generation if the user leaves the page */
  useEffect(() => () => abortControllerRef.current?.abort(), []);

  const onClickEdit = () => {
    const hasUnsavedChanges = store.get(hasUnsavedChangesAtom);
    setModalProps({
      ...(hasUnsavedChanges
        ? {
            description: 'Discard unsaved changes?',
            actionText:
              "Editing your trip details will remove the itinerary, including changes you haven't saved.",
            proceedText: 'Discard and edit',
          }
        : {
            description:
              'Editing your trip details will remove the generated itinerary.',
            actionText: 'Proceed to edit?',
          }),
      proceedAction: () => {
        setItinerary(null);
        setTripDetails('');
        setSavedTrip(null);
        setDisableForm(false);
        // back to the review step, answers intact
        setWizardStep(REVIEW_STEP_INDEX);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setOpenModal(false);
      },
    });
    setOpenModal(true);
  };

  /** for when user clicks on view trip details in saved trips page */
  useEffect(() => {
    if (!state) {
      return;
    }

    const fetchData = async () => {
      try {
        const token = await getToken();
        const data = await getTrip(state, token);

        setDisableForm(true);
        // older trips have markdown instead of a structured itinerary
        setItinerary(data.itinerary ?? null);
        setCleanItinerary(data.itinerary ?? null);
        setTripDetails(data.itinerary ? '' : (data.tripDetails ?? ''));
        setSavedTrip(
          data.itinerary ? { id: data.id, itinerary: data.itinerary } : null
        );

        resetMainForm(
          data.profile
            ? profileToFormValues(data.profile)
            : {
                ...TRAVEL_FORM_DEFAULT_VALUES,
                destinations: data.destinations,
                lengthOfTrip: data.lengthOfTrip,
                arrivalAirport: data.arrivalAirport ?? '',
                departureAirport: data.departureAirport ?? '',
                timeOfArrival: parseTripTime(data.timeOfArrival),
                timeOfDeparture: parseTripTime(data.timeOfDeparture),
                // trips saved before the wizard didn't ask
                travelMonth: 'unsure',
              }
        );
        setWizardStep(REVIEW_STEP_INDEX);
        setWizardMaxStep(REVIEW_STEP_INDEX);

        resetTripDetails({
          tripDetails: data.itinerary ? undefined : data.tripDetails,
        });
      } catch (error) {
        setDisableForm(false);
        window.console.error('Error fetching trip data:', error);
      }
    };

    fetchData();
  }, [
    getToken,
    resetMainForm,
    resetTripDetails,
    setCleanItinerary,
    setDisableAction,
    setDisableForm,
    setItinerary,
    setSavedTrip,
    setTripDetails,
    setWizardMaxStep,
    setWizardStep,
    state,
  ]);

  return {
    onClickGenerateTrip,
    onClickEdit,
    onClickCancel,
  };
};

export default useFormMapDisplayComponentLogic;
