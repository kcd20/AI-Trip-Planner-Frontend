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

  const isOnLoginOrRegisterPage = useMemo(
    () => pathname === '/login' || pathname === '/register',
    [pathname]
  );

  const onClickLandingPage = useCallback(() => {
    sessionStorage.removeItem(PENDING_TRIP_STORAGE_KEY);
    setDisableForm(false);
    setTripDetails('');
    setItinerary(null);
    setSavedTrip(null);
    navigate('/');
  }, [navigate, setDisableForm, setItinerary, setSavedTrip, setTripDetails]);

  return {
    isSignedIn: isSignedIn || false,
    isOnLoginOrRegisterPage,
    onClickLandingPage,
  };
};

export default useNavbarComponentLogic;
