import { useUser } from '@clerk/clerk-react';
import { useSetAtom } from 'jotai';
import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { PENDING_TRIP_STORAGE_KEY } from '../../constants';
import {
  disableFormAtom,
  itineraryAtom,
  savedTripAtom,
  tripDetailsAtom,
} from '../../store/atoms';
import useConfirmDiscardChanges from '../useConfirmDiscardChanges/useConfirmDiscardChanges';

interface UseNavbarComponentLogicReturnInterface {
  isSignedIn: boolean;
  isOnLoginOrRegisterPage: boolean;
  onClickLandingPage: () => void;
}

const useNavbarComponentLogic = (): UseNavbarComponentLogicReturnInterface => {
  const { isSignedIn } = useUser();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const setTripDetails = useSetAtom(tripDetailsAtom);
  const setItinerary = useSetAtom(itineraryAtom);
  const setSavedTrip = useSetAtom(savedTripAtom);
  const setDisableForm = useSetAtom(disableFormAtom);
  const confirmDiscardChanges = useConfirmDiscardChanges();

  const isOnLoginOrRegisterPage = useMemo(
    () => pathname === '/login' || pathname === '/register',
    [pathname]
  );

  const onClickLandingPage = useCallback(() => {
    confirmDiscardChanges(() => {
      sessionStorage.removeItem(PENDING_TRIP_STORAGE_KEY);
      setDisableForm(false);
      setTripDetails('');
      setItinerary(null);
      setSavedTrip(null);
      navigate('/');
    });
  }, [
    confirmDiscardChanges,
    navigate,
    setDisableForm,
    setItinerary,
    setSavedTrip,
    setTripDetails,
  ]);

  return {
    isSignedIn: isSignedIn || false,
    isOnLoginOrRegisterPage,
    onClickLandingPage,
  };
};

export default useNavbarComponentLogic;
