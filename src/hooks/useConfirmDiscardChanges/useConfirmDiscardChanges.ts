import { useSetAtom, useStore } from 'jotai';
import { useCallback } from 'react';

import {
  hasUnsavedChangesAtom,
  modalPropsAtom,
  openModalAtom,
} from '../../store/atoms';

export const DISCARD_CHANGES_TITLE = 'Discard unsaved changes?';

interface ConfirmTextInterface {
  actionText: string;
  proceedText: string;
}

const LEAVE_TEXT: ConfirmTextInterface = {
  actionText:
    "You have changes to this itinerary that you haven't saved. If you continue, they'll be lost.",
  proceedText: 'Discard changes',
};

/**
 * Runs `action` straight away, or after the user confirms when the
 * itinerary on screen has unsaved changes that `action` would throw away.
 */
const useConfirmDiscardChanges = (): ((
  action: () => void,
  text?: ConfirmTextInterface
) => void) => {
  const store = useStore();
  const setOpenModal = useSetAtom(openModalAtom);
  const setModalProps = useSetAtom(modalPropsAtom);

  return useCallback(
    (action, text = LEAVE_TEXT) => {
      // read now, not at render, so the check is never stale
      if (!store.get(hasUnsavedChangesAtom)) {
        action();
        return;
      }
      setModalProps({
        description: DISCARD_CHANGES_TITLE,
        ...text,
        proceedAction: () => {
          setOpenModal(false);
          action();
        },
      });
      setOpenModal(true);
    },
    [setModalProps, setOpenModal, store]
  );
};

export default useConfirmDiscardChanges;
