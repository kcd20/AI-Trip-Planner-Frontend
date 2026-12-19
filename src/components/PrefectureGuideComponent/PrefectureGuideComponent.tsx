import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import SearchIcon from '@mui/icons-material/Search';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { FC, useEffect, useMemo, useState } from 'react';

import theme, { CONTENT_MAX_WIDTH } from '../../config/theme';
import { Interest, INTEREST_OPTIONS } from '../../config/wizard/options';
import { POPULAR_PREFECTURES } from '../../constants';
import usePrefectureGuide from '../../hooks/usePrefectureGuide/usePrefectureGuide';
import filterPrefectures from '../../utils/filterPrefectures/filterPrefectures';
import PrefectureCardComponent, {
  getPrefectureCardId,
} from '../PrefectureCardComponent/PrefectureCardComponent';
import TileMapComponent from '../TileMapComponent/TileMapComponent';

const FILTER_INTERESTS = INTEREST_OPTIONS.filter(
  ({ value }) => value !== 'other'
);

const PrefectureGuideComponent: FC = () => {
  const { picks, hasTrip, togglePick, continuePlanning, planNewTrip } =
    usePrefectureGuide();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [query, setQuery] = useState('');
  const [interests, setInterests] = useState<Interest[]>([]);
  /** a card the map asked for, scrolled to once it's on screen */
  const [scrollTarget, setScrollTarget] = useState<string | null>(null);

  const groups = useMemo(
    () => filterPrefectures(query, interests),
    [query, interests]
  );
  const shown = groups.flatMap(({ prefectures }) => prefectures);
  const isFiltered = query.trim() !== '' || interests.length > 0;
  const showPlanBar = !hasTrip && picks.length > 0;

  const clearFilters = () => {
    setQuery('');
    setInterests([]);
  };

  const toggleInterest = (interest: Interest) =>
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((value) => value !== interest)
        : [...current, interest]
    );

  /** the map jumps to a prefecture's card, showing it if filtered out */
  const goToPrefecture = (name: string) => {
    if (!shown.includes(name)) {
      clearFilters();
    }
    setScrollTarget(name);
  };

  useEffect(() => {
    if (!scrollTarget) {
      return;
    }
    const card = document.getElementById(getPrefectureCardId(scrollTarget));
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      card.focus({ preventScroll: true });
      setScrollTarget(null);
    }
  }, [scrollTarget, groups]);

  return (
    <Box
      component="main"
      data-testid="PrefectureGuideComponent"
      sx={{
        maxWidth: CONTENT_MAX_WIDTH,
        mx: 'auto',
        px: { xs: 2, md: 4 },
        pt: { xs: 3, md: 5 },
        // room for the plan bar pinned to the bottom
        pb: showPlanBar ? 16 : 8,
        display: 'grid',
        gap: { xs: 3, md: 4 },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 4,
        }}
      >
        <Box sx={{ flex: '1 1 360px', display: 'grid', gap: 2.5 }}>
          <Box sx={{ display: 'grid', gap: 1 }}>
            <Typography component="h1" variant="h2">
              Explore Japan’s prefectures
            </Typography>
            <Typography color="text.secondary" sx={{ maxWidth: 560 }}>
              What each of the 47 is known for, the sights not to miss and the
              best time to go. Add the ones you like to your trip.
            </Typography>
          </Box>

          {hasTrip && (
            <Alert severity="info">
              You have a trip open. Choosing a place here starts a new trip.
            </Alert>
          )}

          <TextField
            fullWidth
            label="Search"
            placeholder="e.g. hot springs, castles, Kyoto"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              },
            }}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <Box
            aria-labelledby="explore-interests-label"
            role="group"
            sx={{ display: 'grid', gap: 1 }}
          >
            <Typography
              color="text.secondary"
              id="explore-interests-label"
              variant="overline"
            >
              Good for
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {FILTER_INTERESTS.map(({ value, label }) => {
                const isOn = interests.includes(value);
                return (
                  <Chip
                    key={value}
                    clickable
                    aria-pressed={isOn}
                    color={isOn ? 'primary' : 'default'}
                    label={label}
                    variant={isOn ? 'filled' : 'outlined'}
                    onClick={() => toggleInterest(value)}
                  />
                );
              })}
            </Box>
          </Box>

          <Box
            aria-live="polite"
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}
          >
            <Typography color="text.secondary" variant="body2">
              {isFiltered
                ? `${shown.length} of 47 prefectures`
                : 'All 47 prefectures'}
            </Typography>
            {isFiltered && (
              <Button size="small" variant="text" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </Box>
        </Box>

        {isDesktop && (
          <Box sx={{ flex: 'none' }}>
            <TileMapComponent
              clickHint="Click to read more"
              popular={POPULAR_PREFECTURES}
              selected={hasTrip ? [] : picks}
              onToggle={goToPrefecture}
            />
          </Box>
        )}
      </Box>

      {groups.length === 0 && (
        <Box sx={{ py: 6, textAlign: 'center', display: 'grid', gap: 1.5 }}>
          <Typography variant="h4">No prefectures match</Typography>
          <Typography color="text.secondary">
            Try fewer interests or a different search.
          </Typography>
          <Box>
            <Button variant="outlined" onClick={clearFilters}>
              Clear filters
            </Button>
          </Box>
        </Box>
      )}

      {groups.map(({ label, prefectures }) => (
        <Box
          key={label}
          aria-labelledby={`region-${label}`}
          component="section"
          sx={{ display: 'grid', gap: 2 }}
        >
          <Typography component="h2" id={`region-${label}`} variant="h3">
            {label}
            <Typography
              color="text.secondary"
              component="span"
              sx={{ ml: 1, fontWeight: 400 }}
            >
              {prefectures.length}
            </Typography>
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                lg: 'repeat(3, 1fr)',
              },
              gap: 2,
            }}
          >
            {prefectures.map((name) => (
              <PrefectureCardComponent
                key={name}
                hasTrip={hasTrip}
                isPicked={!hasTrip && picks.includes(name)}
                isPopular={POPULAR_PREFECTURES.includes(name)}
                name={name}
                onPlanNewTrip={planNewTrip}
                onTogglePick={togglePick}
              />
            ))}
          </Box>
        </Box>
      ))}

      {showPlanBar && (
        <Box
          sx={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: (muiTheme) => muiTheme.zIndex.appBar,
            bgcolor: 'background.paper',
            borderTop: 1,
            borderColor: 'divider',
            boxShadow: '0 -6px 20px rgba(22,27,38,.08)',
          }}
        >
          <Box
            sx={{
              maxWidth: CONTENT_MAX_WIDTH,
              mx: 'auto',
              px: { xs: 2, md: 4 },
              py: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Typography sx={{ minWidth: 0 }}>
              <Box component="span" sx={{ fontWeight: 700 }}>
                In your trip:
              </Box>{' '}
              {picks.join(', ')}
            </Typography>
            <Button
              endIcon={<ArrowForwardIcon />}
              sx={{ flex: 'none' }}
              variant="contained"
              onClick={continuePlanning}
            >
              Continue planning
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default PrefectureGuideComponent;
