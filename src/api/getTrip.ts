import axios from 'axios';

import SavedTripsInterface from '../types/SavedTripsInterface';

const getTrip = async (
  state: string,
  token: string | null
): Promise<SavedTripsInterface> => {
  const { data } = await axios.get<SavedTripsInterface>(
    `${import.meta.env.VITE_API_URL}/trip/get/${state}`,
    {
      timeout: 60000,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return data;
};

export default getTrip;
