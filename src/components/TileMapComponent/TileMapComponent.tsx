import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';
import { FC } from 'react';

import PREFECTURE_GUIDE from '../../config/prefectureGuide';
import {
  PREFECTURE_TILES,
  PrefectureTile,
  TILE_MAP_COLUMNS,
} from '../../config/prefectureTiles';
import { COLORS } from '../../config/theme';
import { POPULAR_PREFECTURES } from '../../constants';

export type TileMapSize = 'full' | 'compact' | 'mini';

/** tile width, tile height, gap and label size for each map size */
const DIMENSIONS: Record<
  TileMapSize,
  { width: number; height: number; gap: number; radius: number }
> = {
  full: { width: 60, height: 42, gap: 4, radius: 6 },
  compact: { width: 25, height: 17, gap: 3, radius: 4 },
  mini: { width: 18, height: 13, gap: 2, radius: 3 },
};

interface TileMapComponentProps {
  selected: string[];
  size?: TileMapSize;
  /** only the full size is clickable */
  onToggle?: (prefecture: string) => void;
  popular?: string[];
  disabled?: boolean;
  /** what a click does, in the tooltip; add or remove when left out */
  clickHint?: string;
}

const getTileColors = (isSelected: boolean, isPopular: boolean) => {
  if (isSelected) {
    return { backgroundColor: COLORS.plum, color: '#FFFFFF' };
  }
  if (isPopular) {
    return { backgroundColor: COLORS.indigo, color: '#FFFFFF' };
  }
  return { backgroundColor: COLORS.nezumi, color: COLORS.nezumiText };
};

/** popular tiles stay dark on hover, so the change is a nudge, not a flip */
const getHoverSx = (isSelected: boolean, isPopular: boolean) => {
  if (isSelected) {
    return { boxShadow: `inset 0 0 0 2px ${COLORS.indigoDark}` };
  }
  if (isPopular) {
    return {
      backgroundColor: COLORS.indigoHover,
      boxShadow: 'inset 0 0 0 2px rgba(255,255,255,.45)',
    };
  }
  return {
    backgroundColor: COLORS.indigoLight,
    color: COLORS.indigo,
    fontWeight: 700,
    boxShadow: `inset 0 0 0 2px ${COLORS.indigo}`,
  };
};

/** name, what it's known for, and what a click does */
const TileHint: FC<{
  name: string;
  isPopular: boolean;
  isSelected: boolean;
  clickHint?: string;
}> = ({ name, isPopular, isSelected, clickHint }) => (
  <Box sx={{ display: 'grid', gap: 0.5, py: 0.25 }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box component="span" sx={{ fontWeight: 700, fontSize: 14 }}>
        {name}
      </Box>
      {isPopular && (
        <Box
          component="span"
          sx={{
            px: 0.75,
            borderRadius: 1,
            bgcolor: 'rgba(255,255,255,.16)',
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '.06em',
            textTransform: 'uppercase',
            lineHeight: '18px',
          }}
        >
          Popular
        </Box>
      )}
    </Box>
    {PREFECTURE_GUIDE[name] && (
      <Box component="span">{PREFECTURE_GUIDE[name].highlight}</Box>
    )}
    <Box component="span" sx={{ opacity: 0.7, fontSize: 12 }}>
      {clickHint ?? (isSelected ? 'Click to remove' : 'Click to add')}
    </Box>
  </Box>
);

const getGridPosition = ({
  column,
  row,
  columnSpan = 1,
  rowSpan = 1,
}: PrefectureTile) => ({
  gridColumn: `${column} / span ${columnSpan}`,
  gridRow: `${row} / span ${rowSpan}`,
});

const TileMapComponent: FC<TileMapComponentProps> = ({
  selected,
  size = 'full',
  onToggle,
  popular = POPULAR_PREFECTURES,
  disabled = false,
  clickHint,
}) => {
  const { width, height, gap, radius } = DIMENSIONS[size];
  const isInteractive = size === 'full' && !!onToggle && !disabled;

  const gridSx = {
    display: 'grid',
    gridTemplateColumns: `repeat(${TILE_MAP_COLUMNS}, ${width}px)`,
    gridAutoRows: `${height}px`,
    gap: `${gap}px`,
  };

  if (size !== 'full') {
    const label = selected.length
      ? `Map of Japan with ${selected.join(', ')} highlighted`
      : 'Map of Japan';
    return (
      <Box
        aria-label={label}
        data-testid="TileMapComponent"
        role="img"
        sx={gridSx}
      >
        {PREFECTURE_TILES.map((tile) => (
          <Box
            key={tile.name}
            data-selected={selected.includes(tile.name)}
            sx={{
              ...getGridPosition(tile),
              ...getTileColors(selected.includes(tile.name), false),
              borderRadius: `${radius}px`,
            }}
          />
        ))}
      </Box>
    );
  }

  return (
    <Box
      aria-label="Map of Japan's 47 prefectures"
      data-testid="TileMapComponent"
      role="group"
      sx={gridSx}
    >
      {PREFECTURE_TILES.map((tile) => {
        const isSelected = selected.includes(tile.name);
        const isPopular = popular.includes(tile.name);

        return (
          <Tooltip
            key={tile.name}
            describeChild
            disableInteractive
            enterDelay={150}
            placement="top"
            slotProps={{
              tooltip: {
                sx: { maxWidth: 260, fontSize: 13, lineHeight: 1.45 },
              },
            }}
            title={
              isInteractive ? (
                <TileHint
                  clickHint={clickHint}
                  isPopular={isPopular}
                  isSelected={isSelected}
                  name={tile.name}
                />
              ) : (
                ''
              )
            }
          >
            <ButtonBase
              aria-label={tile.name}
              aria-pressed={isSelected}
              disabled={!isInteractive}
              sx={{
                ...getGridPosition(tile),
                ...getTileColors(isSelected, isPopular),
                borderRadius: `${radius}px`,
                fontFamily: 'inherit',
                fontSize: 11,
                lineHeight: 1.1,
                fontWeight: isSelected || isPopular ? 700 : 500,
                textAlign: 'center',
                // a selected popular tile keeps a ring so it still reads as popular
                boxShadow:
                  isSelected && isPopular
                    ? `inset 0 0 0 2px #FFFFFF, 0 0 0 2px ${COLORS.plum}`
                    : 'none',
                '&.Mui-disabled': { cursor: 'default' },
                '&:hover': getHoverSx(isSelected, isPopular),
                '&.Mui-focusVisible': {
                  outline: `3px solid ${COLORS.indigo}`,
                  outlineOffset: 2,
                },
              }}
              onClick={() => onToggle?.(tile.name)}
            >
              {tile.name}
            </ButtonBase>
          </Tooltip>
        );
      })}
    </Box>
  );
};

export default TileMapComponent;
