import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';

import { TIME_DISPLAY_FORMAT } from '../../constants';

dayjs.extend(customParseFormat);

/**
 * Trip times are wall-clock times in Japan as the user picked them
 * (e.g. "10:00 am"). They are stored as plain strings and never converted
 * between timezones, so they read the same for users anywhere.
 */
export const formatTripTime = (
  time: Dayjs | string | undefined | null
): string | undefined =>
  time ? dayjs(time).format(TIME_DISPLAY_FORMAT) : undefined;

/** Turns a stored time like "02:00 pm" back into a Dayjs (on today's date) for the time picker. */
export const parseTripTime = (time: string | undefined): Dayjs | undefined => {
  if (!time) {
    return undefined;
  }
  const parsed = dayjs(
    `${dayjs().format('YYYY-MM-DD')} ${time}`,
    `YYYY-MM-DD ${TIME_DISPLAY_FORMAT}`,
    true
  );
  return parsed.isValid() ? parsed : undefined;
};
