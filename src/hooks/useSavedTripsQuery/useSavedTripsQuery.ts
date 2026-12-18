import { useAuth } from '@clerk/clerk-react';
import { useQuery, UseQueryResult } from '@tanstack/react-query';

import getSavedTrips from '../../api/getSavedTrips';
import SavedTripsInterface from '../../types/SavedTripsInterface';
import useLoader from '../useLoader/useLoader';

const useSavedTripsQuery = ({
  enabled = true,
}: { enabled?: boolean } = {}): UseQueryResult<
  SavedTripsInterface[],
  Error
> => {
  const { getToken } = useAuth();
  const { openLoader, closeLoader } = useLoader('spin');
  return useQuery({
    queryKey: ['savedTrips'],
    enabled,
    queryFn: async () => {
      openLoader();
      try {
        const token = await getToken();
        return await getSavedTrips(token);
      } finally {
        closeLoader();
      }
    },
  });
};

export default useSavedTripsQuery;
