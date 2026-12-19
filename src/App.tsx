import { useAtom, useAtomValue } from 'jotai';
import { ReactNode, useCallback, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import LoaderComponent from './components/common/LoaderComponent/LoaderComponent';
import ModalComponent from './components/common/ModalComponent/ModalComponent';
import SnackbarComponent from './components/common/SnackbarComponent/SnackbarComponent';
import NavbarComponent from './components/NavbarComponent/NavbarComponent';
import {
  hasTripAtom,
  hasUnsavedChangesAtom,
  loaderAtom,
  modalPropsAtom,
  openModalAtom,
  openSnackbarAtom,
  snackbarAtom,
} from './store/atoms';

const App = (): ReactNode => {
  const [openSnackbar, setOpenSnackbar] = useAtom(openSnackbarAtom);
  const { description: snackbarDescription, severity } =
    useAtomValue(snackbarAtom);
  const onCloseSnackbar = useCallback(() => {
    setOpenSnackbar(false);
  }, [setOpenSnackbar]);

  const [openModal, setOpenModal] = useAtom(openModalAtom);
  const modalProps = useAtomValue(modalPropsAtom);
  const {
    description: modalDescription,
    actionText,
    proceedText,
    proceedAction,
  } = modalProps;
  const closeModal = useCallback(() => {
    setOpenModal(false);
  }, [setOpenModal]);

  const { openLoader, variant } = useAtomValue(loaderAtom);
  // the trip page pins its actions to the bottom of the screen on mobile
  const { pathname } = useLocation();
  const hasTrip = useAtomValue(hasTripAtom);

  // reloading or closing the tab would lose unsaved itinerary changes
  const hasUnsavedChanges = useAtomValue(hasUnsavedChangesAtom);
  useEffect(() => {
    if (!hasUnsavedChanges) {
      return undefined;
    }
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasUnsavedChanges]);

  return (
    <>
      <NavbarComponent />
      <ModalComponent
        actionText={actionText}
        closeModal={closeModal}
        description={modalDescription}
        openModal={openModal}
        proceedAction={proceedAction}
        proceedText={proceedText}
      />
      <LoaderComponent openLoader={openLoader} variant={variant} />
      <SnackbarComponent
        aboveActionBar={pathname === '/' && hasTrip}
        description={snackbarDescription}
        openSnackbar={openSnackbar}
        severity={severity}
        onClose={onCloseSnackbar}
      />
      <Outlet />
    </>
  );
};

export default App;
