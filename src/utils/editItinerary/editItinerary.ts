import {
  SlotPeriod,
  TripDay,
  TripItem,
  TripItinerary,
  TripSlot,
} from '../../types/TripItinerary';

/**
 * Edits to a structured itinerary. Each returns a new itinerary and leaves
 * the one passed in untouched, so earlier versions can be kept for undo.
 */

export const PERIOD_ORDER: SlotPeriod[] = ['morning', 'afternoon', 'evening'];

/** the most places a part of the day can hold; the server allows no more */
export const MAX_ITEMS_PER_PERIOD = 4;

/** the parts of the day with no room for another place */
export const getFullPeriods = (slots: TripSlot[]): SlotPeriod[] =>
  slots
    .filter((slot) => slot.items.length >= MAX_ITEMS_PER_PERIOD)
    .map((slot) => slot.period);

export interface ItemDraft {
  place: string;
  note: string;
  station?: string;
}

const newId = (): string =>
  globalThis.crypto?.randomUUID?.() ??
  `item-${Date.now()}-${Math.random().toString(36).slice(2)}`;

const tidy = ({ place, note, station }: ItemDraft): ItemDraft => ({
  place: place.trim(),
  note: note.trim(),
  // left out rather than blank, as for places the AI suggests without one
  station: station?.trim() || undefined,
});

const updateDay = (
  itinerary: TripItinerary,
  dayId: string,
  update: (day: TripDay) => TripDay
): TripItinerary => ({
  ...itinerary,
  days: itinerary.days.map((day) => (day.id === dayId ? update(day) : day)),
});

/** keeps slots in day order and drops any left empty */
const withSlots = (day: TripDay, slots: TripSlot[]): TripDay => ({
  ...day,
  slots: slots
    .filter((slot) => slot.items.length > 0)
    .sort(
      (a, b) => PERIOD_ORDER.indexOf(a.period) - PERIOD_ORDER.indexOf(b.period)
    ),
});

const findItem = (day: TripDay, itemId: string): TripItem | undefined =>
  day.slots.flatMap((slot) => slot.items).find((item) => item.id === itemId);

const withoutItem = (slots: TripSlot[], itemId: string): TripSlot[] =>
  slots.map((slot) => ({
    ...slot,
    items: slot.items.filter((item) => item.id !== itemId),
  }));

/** adds the item at the end of the period, making the slot if the day has none */
const withItemIn = (
  day: TripDay,
  slots: TripSlot[],
  period: SlotPeriod,
  item: TripItem
): TripSlot[] =>
  slots.some((slot) => slot.period === period)
    ? slots.map((slot) =>
        slot.period === period
          ? { ...slot, items: [...slot.items, item] }
          : slot
      )
    : [
        ...slots,
        { id: `${day.id}-${period}`, period, area: '', items: [item] },
      ];

export const updateItem = (
  itinerary: TripItinerary,
  dayId: string,
  itemId: string,
  draft: ItemDraft
): TripItinerary =>
  updateDay(itinerary, dayId, (day) => ({
    ...day,
    slots: day.slots.map((slot) => ({
      ...slot,
      items: slot.items.map((item) =>
        item.id === itemId ? { ...item, ...tidy(draft) } : item
      ),
    })),
  }));

export const removeItem = (
  itinerary: TripItinerary,
  dayId: string,
  itemId: string
): TripItinerary =>
  updateDay(itinerary, dayId, (day) =>
    withSlots(day, withoutItem(day.slots, itemId))
  );

export const addItem = (
  itinerary: TripItinerary,
  dayId: string,
  period: SlotPeriod,
  draft: ItemDraft
): TripItinerary =>
  updateDay(itinerary, dayId, (day) =>
    withSlots(
      day,
      withItemIn(day, day.slots, period, {
        id: newId(),
        ...tidy(draft),
        userAdded: true,
      })
    )
  );

/** swaps the item with its neighbour in the same part of the day */
export const moveItem = (
  itinerary: TripItinerary,
  dayId: string,
  itemId: string,
  direction: -1 | 1
): TripItinerary =>
  updateDay(itinerary, dayId, (day) => ({
    ...day,
    slots: day.slots.map((slot) => {
      const from = slot.items.findIndex((item) => item.id === itemId);
      const to = from + direction;
      if (from === -1 || to < 0 || to >= slot.items.length) {
        return slot;
      }
      const items = [...slot.items];
      [items[from], items[to]] = [items[to], items[from]];
      return { ...slot, items };
    }),
  }));

/** moves the item to the end of another part of the same day */
export const moveItemToPeriod = (
  itinerary: TripItinerary,
  dayId: string,
  itemId: string,
  period: SlotPeriod
): TripItinerary =>
  updateDay(itinerary, dayId, (day) => {
    const item = findItem(day, itemId);
    if (!item) {
      return day;
    }
    return withSlots(
      day,
      withItemIn(day, withoutItem(day.slots, itemId), period, item)
    );
  });

/** puts a reworked day in place of the day with the same id */
export const replaceDay = (
  itinerary: TripItinerary,
  day: TripDay
): TripItinerary => updateDay(itinerary, day.id, () => day);
