import { useAtom } from 'jotai';
import { useCallback } from 'react';

import { itineraryAtom, itineraryHistoryAtom } from '../../store/atoms';
import { TripItinerary } from '../../types/TripItinerary';

const MAX_HISTORY = 30;

interface UseItineraryEditorReturnInterface {
  /** applies an edit; `label` describes it for the Undo button */
  edit: (
    change: (itinerary: TripItinerary) => TripItinerary,
    label: string
  ) => void;
  undo: () => void;
  /** what Undo would undo, or null when there's nothing */
  undoLabel: string | null;
}

const useItineraryEditor = (): UseItineraryEditorReturnInterface => {
  const [itinerary, setItinerary] = useAtom(itineraryAtom);
  const [history, setHistory] = useAtom(itineraryHistoryAtom);

  const last = history.at(-1);
  const canUndo = !!itinerary && last?.after === itinerary;

  const edit = useCallback(
    (change: (current: TripItinerary) => TripItinerary, label: string) => {
      if (!itinerary) {
        return;
      }
      const after = change(itinerary);
      setItinerary(after);
      setHistory((entries) => {
        // entries for an older itinerary no longer apply
        const current = entries.at(-1)?.after === itinerary ? entries : [];
        return [...current, { before: itinerary, after, label }].slice(
          -MAX_HISTORY
        );
      });
    },
    [itinerary, setHistory, setItinerary]
  );

  const undo = useCallback(() => {
    if (!canUndo || !last) {
      return;
    }
    setItinerary(last.before);
    setHistory((entries) => entries.slice(0, -1));
  }, [canUndo, last, setHistory, setItinerary]);

  return { edit, undo, undoLabel: canUndo && last ? last.label : null };
};

export default useItineraryEditor;
