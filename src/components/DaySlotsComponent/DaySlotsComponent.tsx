import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import NightsStayOutlinedIcon from '@mui/icons-material/NightsStayOutlined';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import TrainOutlinedIcon from '@mui/icons-material/TrainOutlined';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import WbTwilightOutlinedIcon from '@mui/icons-material/WbTwilightOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { FC, Fragment, useState } from 'react';

import { COLORS } from '../../config/theme';
import useItineraryEditor from '../../hooks/useItineraryEditor/useItineraryEditor';
import useRefineDay from '../../hooks/useRefineDay/useRefineDay';
import useSnackbar from '../../hooks/useSnackbar/useSnackbar';
import {
  SlotPeriod,
  TripItem,
  TripProfile,
  TripSlot,
} from '../../types/TripItinerary';
import {
  addItem,
  getFullPeriods,
  MAX_ITEMS_PER_PERIOD,
  moveItem,
  moveItemToPeriod,
  PERIOD_ORDER,
  removeItem,
  updateItem,
} from '../../utils/editItinerary/editItinerary';
import { PERIOD_LABELS } from '../../utils/itineraryToMarkdown/itineraryToMarkdown';
import DayRefineFormComponent from '../DayRefineFormComponent/DayRefineFormComponent';
import ItineraryItemFormComponent from '../ItineraryItemFormComponent/ItineraryItemFormComponent';

const PERIOD_ICONS: Record<SlotPeriod, typeof SvgIcon> = {
  morning: WbTwilightOutlinedIcon,
  afternoon: WbSunnyOutlinedIcon,
  evening: NightsStayOutlinedIcon,
};

const visuallyHiddenSx = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;

const actionSx = { width: 36, height: 36, color: 'text.secondary' };

interface ItemRowProps {
  dayId: string;
  item: TripItem;
  period: SlotPeriod;
  isFirst: boolean;
  isLast: boolean;
  isEditing: boolean;
  /** parts of the day it can't be moved to */
  fullPeriods: SlotPeriod[];
}

const ItemRow: FC<ItemRowProps> = ({
  dayId,
  item,
  period,
  isFirst,
  isLast,
  isEditing,
  fullPeriods,
}) => {
  const { edit } = useItineraryEditor();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [moveMenuAnchor, setMoveMenuAnchor] = useState<HTMLElement | null>(
    null
  );
  const { id, place, note, station, userAdded } = item;

  const move = (change: Parameters<typeof edit>[0], label: string) => {
    setMoveMenuAnchor(null);
    edit(change, label);
  };

  if (isEditing && isFormOpen) {
    return (
      <Box component="li" sx={{ listStyle: 'none', ml: -2.75 }}>
        <ItineraryItemFormComponent
          initial={{ place, note, station }}
          submitLabel="Save place"
          onCancel={() => setIsFormOpen(false)}
          onSave={(draft) => {
            edit(
              (itinerary) => updateItem(itinerary, dayId, id, draft),
              `edit ${place}`
            );
            setIsFormOpen(false);
          }}
        />
      </Box>
    );
  }

  return (
    <Typography
      component="li"
      sx={{ pl: 0.5, '&::marker': { color: 'secondary.main' } }}
    >
      {/* the edit buttons go beside the text, or under it on narrow screens */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'stretch', sm: 'flex-start' },
          gap: { xs: 0, sm: 1 },
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box component="strong" sx={{ fontWeight: 700 }}>
            {place}
          </Box>
          {note && ` – ${note}`}
          {userAdded && (
            <Chip
              label="Added by you"
              size="small"
              sx={{
                ml: 1,
                height: 22,
                fontSize: 12,
                bgcolor: COLORS.indigoLight,
                color: COLORS.indigo,
                verticalAlign: 'text-bottom',
              }}
            />
          )}
          {station && (
            <Typography
              color="text.secondary"
              component="span"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                mt: 0.25,
              }}
              variant="body2"
            >
              <TrainOutlinedIcon
                aria-hidden="true"
                sx={{ fontSize: 16, color: 'secondary.dark' }}
              />
              <span>
                <Box component="span" sx={visuallyHiddenSx}>
                  Nearest station:{' '}
                </Box>
                {station}
              </span>
            </Typography>
          )}
        </Box>
        {isEditing && (
          <Box
            sx={{
              display: 'flex',
              flex: 'none',
              mt: { xs: 0, sm: -0.75 },
              ml: { xs: -1, sm: 0 },
            }}
          >
            <Tooltip title="Edit">
              <IconButton
                aria-label={`Edit ${place}`}
                sx={actionSx}
                onClick={() => setIsFormOpen(true)}
              >
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Move">
              <IconButton
                aria-controls={moveMenuAnchor ? `${id}-move` : undefined}
                aria-expanded={moveMenuAnchor ? 'true' : undefined}
                aria-haspopup="menu"
                aria-label={`Move ${place}`}
                sx={actionSx}
                onClick={(event) => setMoveMenuAnchor(event.currentTarget)}
              >
                <SwapVertIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Remove">
              <IconButton
                aria-label={`Remove ${place}`}
                sx={actionSx}
                onClick={() =>
                  edit(
                    (itinerary) => removeItem(itinerary, dayId, id),
                    `remove ${place}`
                  )
                }
              >
                <DeleteOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={moveMenuAnchor}
              id={`${id}-move`}
              open={!!moveMenuAnchor}
              onClose={() => setMoveMenuAnchor(null)}
            >
              <MenuItem
                disabled={isFirst}
                onClick={() =>
                  move(
                    (itinerary) => moveItem(itinerary, dayId, id, -1),
                    `move ${place}`
                  )
                }
              >
                Move up
              </MenuItem>
              <MenuItem
                disabled={isLast}
                onClick={() =>
                  move(
                    (itinerary) => moveItem(itinerary, dayId, id, 1),
                    `move ${place}`
                  )
                }
              >
                Move down
              </MenuItem>
              <Divider />
              {PERIOD_ORDER.filter((other) => other !== period).map((other) => (
                <MenuItem
                  key={other}
                  disabled={fullPeriods.includes(other)}
                  onClick={() =>
                    move(
                      (itinerary) =>
                        moveItemToPeriod(itinerary, dayId, id, other),
                      `move ${place}`
                    )
                  }
                >
                  Move to {PERIOD_LABELS[other].toLowerCase()}
                  {fullPeriods.includes(other) && ' (full)'}
                </MenuItem>
              ))}
            </Menu>
          </Box>
        )}
      </Box>
    </Typography>
  );
};

interface DaySlotsComponentProps {
  dayId: string;
  dayNumber?: number;
  slots: TripSlot[];
  /** shows the controls for changing places */
  isEditing?: boolean;
  /** the trip's answers, for asking the AI to change the day */
  getProfile?: () => TripProfile;
}

/** a day's morning, afternoon and evening, whichever it has */
const DaySlotsComponent: FC<DaySlotsComponentProps> = ({
  dayId,
  dayNumber = 1,
  slots,
  isEditing = false,
  getProfile,
}) => {
  const { edit } = useItineraryEditor();
  const { openSnackbar } = useSnackbar();
  // one form at a time under the day: add a place, or ask the AI
  const [openForm, setOpenForm] = useState<'add' | 'refine' | null>(null);
  const isAdding = openForm === 'add';
  const setIsAdding = (adding: boolean) => setOpenForm(adding ? 'add' : null);
  const { refineDay, cancel, isRefining, error, clearError } = useRefineDay(
    getProfile ?? (() => ({}) as TripProfile)
  );

  const closeRefine = () => {
    if (isRefining) {
      cancel();
      return;
    }
    clearError();
    setOpenForm(null);
  };

  const onRefine = async (period: SlotPeriod | undefined, request: string) => {
    const changed = await refineDay({ dayId, dayNumber, period, request });
    if (changed) {
      setOpenForm(null);
      openSnackbar({
        severity: 'success',
        description: `Day ${dayNumber} changed. Use Undo to go back.`,
      });
    }
  };
  const fullPeriods = getFullPeriods(slots);
  const openPeriods = PERIOD_ORDER.filter(
    (period) => !fullPeriods.includes(period)
  );
  const lastPeriod = slots.at(-1)?.period;

  return (
    <Box sx={{ display: 'grid', gap: { xs: 2, md: 2.5 } }}>
      {/* the day can't be changed by hand while the AI reworks it */}
      <Box
        aria-busy={isRefining}
        inert={isRefining || undefined}
        sx={{
          display: 'grid',
          gap: { xs: 2, md: 2.5 },
          opacity: isRefining ? 0.45 : 1,
          transition: 'opacity .2s',
        }}
      >
        {slots.map(({ id, period, area, travel, items }, index) => {
          const Icon = PERIOD_ICONS[period];
          return (
            <Fragment key={id}>
              {index > 0 && <Divider sx={{ borderColor: COLORS.innerRule }} />}
              <Box component="section" sx={{ display: 'grid', gap: 1.25 }}>
                <Typography
                  component="h3"
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}
                  variant="subtitle1"
                >
                  <Icon
                    aria-hidden="true"
                    sx={{ color: 'secondary.dark', fontSize: 22 }}
                  />
                  {PERIOD_LABELS[period]}
                  {area && (
                    <Box
                      component="span"
                      sx={{ fontWeight: 500, color: 'text.secondary' }}
                    >
                      · {area}
                    </Box>
                  )}
                </Typography>
                {travel && (
                  <Typography
                    color="text.secondary"
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 0.75,
                      mt: -0.5,
                      maxWidth: '68ch',
                    }}
                    variant="body2"
                  >
                    <TrainOutlinedIcon
                      aria-hidden="true"
                      sx={{ fontSize: 18, mt: '1px', color: 'secondary.dark' }}
                    />
                    <span>
                      <Box component="span" sx={visuallyHiddenSx}>
                        Getting there:{' '}
                      </Box>
                      {travel}
                    </span>
                  </Typography>
                )}
                <Box
                  component="ul"
                  sx={{
                    m: 0,
                    pl: 2.75,
                    display: 'grid',
                    gap: 1,
                    maxWidth: isEditing ? 'none' : '68ch',
                  }}
                >
                  {items.map((item, itemIndex) => (
                    <ItemRow
                      key={item.id}
                      dayId={dayId}
                      fullPeriods={fullPeriods}
                      isEditing={isEditing}
                      isFirst={itemIndex === 0}
                      isLast={itemIndex === items.length - 1}
                      item={item}
                      period={period}
                    />
                  ))}
                </Box>
              </Box>
            </Fragment>
          );
        })}
      </Box>

      {isEditing && !slots.length && !isAdding && (
        <Typography color="text.secondary">
          Nothing planned for this day yet.
        </Typography>
      )}

      {isEditing && !openPeriods.length && (
        <Typography color="text.secondary" variant="body2">
          This day is full: each time of day holds up to {MAX_ITEMS_PER_PERIOD}{' '}
          places. Remove one to add another.
        </Typography>
      )}

      {isEditing && openForm === 'refine' && (
        <DayRefineFormComponent
          dayNumber={dayNumber}
          error={error}
          isRefining={isRefining}
          slots={slots}
          onCancel={closeRefine}
          onSubmit={onRefine}
        />
      )}

      {isEditing &&
        openForm !== 'refine' &&
        (isAdding ? (
          <ItineraryItemFormComponent
            fullPeriods={fullPeriods}
            initialPeriod={
              lastPeriod && openPeriods.includes(lastPeriod)
                ? lastPeriod
                : openPeriods[0]
            }
            submitLabel="Add place"
            onCancel={() => setIsAdding(false)}
            onSave={(draft, period) => {
              edit(
                (itinerary) => addItem(itinerary, dayId, period, draft),
                `add ${draft.place.trim()}`
              );
              setIsAdding(false);
            }}
          />
        ) : (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {!!openPeriods.length && (
              <Button
                size="small"
                startIcon={<AddIcon />}
                variant="text"
                onClick={() => setIsAdding(true)}
              >
                Add a place
              </Button>
            )}
            {getProfile && (
              <Button
                size="small"
                startIcon={<AutoAwesomeOutlinedIcon />}
                variant="text"
                onClick={() => setOpenForm('refine')}
              >
                Change with AI
              </Button>
            )}
          </Box>
        ))}
    </Box>
  );
};

export default DaySlotsComponent;
