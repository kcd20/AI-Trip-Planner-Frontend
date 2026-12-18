import { useCallback, useState } from 'react';

import SavedTripsInterface from '../../types/SavedTripsInterface';
import useSnackbar from '../useSnackbar/useSnackbar';

export type TripPdfData = Omit<SavedTripsInterface, 'createdOn' | 'id'>;

/** "Tokyo_Kyoto_itinerary.pdf", or with the date the trip was saved */
export const getTripPdfFileName = (
  destinations: string[],
  prefix?: string
): string =>
  `${[prefix, ...destinations, 'itinerary'].filter(Boolean).join('_')}.pdf`;

/**
 * Builds the PDF only when asked, rather than rendering one for every trip
 * up front. The PDF library is loaded on first use.
 */
const useDownloadTripPdf = (): {
  downloadTripPdf: (trip: TripPdfData, fileName: string) => Promise<void>;
  isDownloading: boolean;
} => {
  const { openSnackbar } = useSnackbar();
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadTripPdf = useCallback(
    async (trip: TripPdfData, fileName: string) => {
      setIsDownloading(true);
      try {
        const [{ pdf }, { default: TripPdfComponent }] = await Promise.all([
          import('@react-pdf/renderer'),
          import('../../components/TripPdfComponent/TripPdfComponent'),
        ]);
        const blob = await pdf(<TripPdfComponent {...trip} />).toBlob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } catch (error) {
        openSnackbar({
          severity: 'error',
          description: "We couldn't create the PDF. Please try again.",
        });
      } finally {
        setIsDownloading(false);
      }
    },
    [openSnackbar]
  );

  return { downloadTripPdf, isDownloading };
};

export default useDownloadTripPdf;
