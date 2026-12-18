import { zodResolver } from '@hookform/resolvers/zod';
import Box from '@mui/material/Box';
import { useAtomValue } from 'jotai';
import { FC, useEffect, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import FormMapDisplayComponent from '../../components/FormMapDisplayComponent/FormMapDisplayComponent';
import HeroComponent from '../../components/HeroComponent/HeroComponent';
import TripDetailsComponent from '../../components/TripDetailsComponent/TripDetailsComponent';
import { TravelForm, travelFormSchema } from '../../config/formSchema';
import { disableActionsAtom, hasTripAtom } from '../../store/atoms';
import TravelFormInterface from '../../types/TravelFormInterface';
import { loadTripDraft, saveTripDraft } from '../../utils/tripDraft/tripDraft';

const TripPlannerPage: FC = () => {
  const hasTrip = useAtomValue(hasTripAtom);
  const isGenerating = useAtomValue(disableActionsAtom);

  // the wizard's answers come back after a reload
  const [draft] = useState(loadTripDraft);
  const mainFormMethods = useForm<TravelForm>({
    mode: 'all',
    // the wizard's steps unmount their fields, so answers must outlive them
    shouldUnregister: false,
    defaultValues: draft,
    resolver: zodResolver(travelFormSchema),
  });
  const {
    getValues: getMainFormValues,
    handleSubmit,
    reset: resetMainForm,
    watch,
  } = mainFormMethods;

  useEffect(() => {
    const subscription = watch((values) =>
      saveTripDraft(values as Partial<TravelFormInterface>)
    );
    return () => subscription.unsubscribe();
  }, [watch]);

  const tripDetailsFormMethods = useForm<{ tripDetails?: string }>({
    mode: 'all',
    shouldUnregister: true,
  });
  const { reset: resetTripDetails } = tripDetailsFormMethods;

  return (
    <Box component="main" sx={{ pb: hasTrip ? 0 : 8 }}>
      {!hasTrip && !isGenerating && <HeroComponent />}
      <FormProvider {...mainFormMethods}>
        <FormMapDisplayComponent
          getMainFormValues={getMainFormValues}
          handleSubmit={handleSubmit}
          resetMainForm={resetMainForm}
          resetTripDetails={resetTripDetails}
        />
      </FormProvider>
      <FormProvider {...tripDetailsFormMethods}>
        {hasTrip && (
          <TripDetailsComponent getMainFormValues={getMainFormValues} />
        )}
      </FormProvider>
    </Box>
  );
};

export default TripPlannerPage;
