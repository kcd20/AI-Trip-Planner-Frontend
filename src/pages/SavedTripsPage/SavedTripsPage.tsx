import Box from '@mui/material/Box';
import { FC } from 'react';

import SavedTripsComponent from '../../components/SavedTripsComponent/SavedTripsComponent';
import { CONTENT_MAX_WIDTH } from '../../config/theme';

const SavedTripsPage: FC = () => {
  return (
    <Box
      component="main"
      sx={{
        maxWidth: CONTENT_MAX_WIDTH,
        mx: 'auto',
        px: { xs: 2, md: 4 },
        pt: { xs: 3, md: 6 },
        pb: 8,
      }}
    >
      <SavedTripsComponent />
    </Box>
  );
};

export default SavedTripsPage;
