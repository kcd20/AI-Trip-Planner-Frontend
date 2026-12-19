import { useAtomValue, useSetAtom } from 'jotai';
import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  disableFormAtom,
  hasTripAtom,
  itineraryAtom,
  savedTripAtom,
  tripDetailsAtom,
  wizardStepAtom,
} from '../../store/atoms';
import { loadTripDraft, saveTripDraft } from '../../utils/tripDraft/tripDraft';
import useConfirmDiscardChanges from '../useConfirmDiscardChanges/useConfirmDiscardChanges';

/** the wizard's first step, where the prefectures are picked */
const WHERE_STEP_INDEX = 0;

interface UsePrefectureGuideReturnInterface {
  /** prefectures already in the trip being planned */
  picks: string[];
  /** a generated or saved trip is open on the planner */
  hasTrip: boolean;
  togglePick: (prefecture: string) => void;
  continuePlanning: () => void;
  /** replaces the open trip with a new one starting here */
  planNewTrip: (prefecture: string) => void;
}

/**
 * Picks on the Explore page go straight into the wizard's saved answers, so
 * the planner shows them when the user goes back to it.
 */
const usePrefectureGuide = (): UsePrefectureGuideReturnInterface => {
  const navigate = useNavigate();
  const hasTrip = useAtomValue(hasTripAtom);
  const setItinerary = useSetAtom(itineraryAtom);
  const setTripDetails = useSetAtom(tripDetailsAtom);
  const setSavedTrip = useSetAtom(savedTripAtom);
  const setDisableForm = useSetAtom(disableFormAtom);
  const setWizardStep = useSetAtom(wizardStepAtom);
  const confirmDiscardChanges = useConfirmDiscardChanges();
  const [picks, setPicks] = useState(() => loadTripDraft().destinations);

  const togglePick = useCallback((prefecture: string) => {
    const draft = loadTripDraft();
    const destinations = draft.destinations.includes(prefecture)
      ? draft.destinations.filter((name) => name !== prefecture)
      : [...draft.destinations, prefecture];
    saveTripDraft({ ...draft, destinations });
    setPicks(destinations);
  }, []);

  const continuePlanning = useCallback(() => {
    setWizardStep(WHERE_STEP_INDEX);
    navigate('/');
  }, [navigate, setWizardStep]);

  const planNewTrip = useCallback(
    (prefecture: string) => {
      confirmDiscardChanges(() => {
        setItinerary(null);
        setTripDetails('');
        setSavedTrip(null);
        setDisableForm(false);
        // the other answers stay, so only the place changes
        saveTripDraft({ ...loadTripDraft(), destinations: [prefecture] });
        setWizardStep(WHERE_STEP_INDEX);
        navigate('/');
      });
    },
    [
      confirmDiscardChanges,
      navigate,
      setDisableForm,
      setItinerary,
      setSavedTrip,
      setTripDetails,
      setWizardStep,
    ]
  );

  return { picks, hasTrip, togglePick, continuePlanning, planNewTrip };
};

export default usePrefectureGuide;
