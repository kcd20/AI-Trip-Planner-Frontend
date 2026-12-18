import axios from 'axios';

interface postGenerateTripReqInterface {
  destinations: string[];
  lengthOfTrip: string;
  arrivalAirport?: string;
  departureAirport?: string;
  timeOfArrival?: string;
  timeOfDeparture?: string;
}

const postGenerateTrip = async (
  postGenerateTripReq: postGenerateTripReqInterface,
  signal?: AbortSignal
): Promise<string> => {
  const { data } = await axios.post(
    `${import.meta.env.VITE_API_URL}/generate`,
    postGenerateTripReq,
    // generous timeout: the backend host can take a while to wake from idle
    { timeout: 90000, signal }
  );
  return data;
};

export default postGenerateTrip;
