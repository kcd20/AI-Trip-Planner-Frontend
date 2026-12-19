import { createTheme, Shadows } from '@mui/material/styles';

/** "Aizome & Sakura": the visual direction from DESIGN_HANDOFF.md */

declare module '@mui/material/styles' {
  interface Palette {
    sakura: string;
    nezumi: string;
    nezumiText: string;
  }
  interface PaletteOptions {
    sakura?: string;
    nezumi?: string;
    nezumiText?: string;
  }
}

export const COLORS = {
  indigo: '#1A2B4C',
  indigoDark: '#111D35',
  indigoLight: '#E7ECF5',
  /** hover on dark indigo tiles; white text stays above 9:1 */
  indigoHover: '#2E4573',
  indigoWave: '#22365E',
  plum: '#B83B6B',
  plumDark: '#8E2A52',
  plumLight: '#F6DDE6',
  sakura: '#F2B8CB',
  nezumi: '#E3E6EC',
  nezumiText: '#434B5C',
  page: '#F2F4F7',
  paper: '#FFFFFF',
  text: '#161B26',
  textSecondary: '#5A6272',
  heroText: '#C9D1E0',
  divider: '#DDE1E8',
  innerRule: '#E9ECF1',
  inputBorder: '#8A92A3',
  error: '#B3261E',
  disabledText: '#5F6676',
  disabledBg: '#EDEFF3',
  tooltip: '#161B26',
} as const;

export const HEADING_FONT =
  "'Zen Maru Gothic', 'Hiragino Maru Gothic ProN', sans-serif";
export const BODY_FONT =
  "'Zen Kaku Gothic New', 'Hiragino Sans', system-ui, sans-serif";

export const SHADOW_CARD =
  '0 1px 2px rgba(22,27,38,.06), 0 1px 1px rgba(22,27,38,.04)';
export const SHADOW_RAISED = '0 6px 20px rgba(22,27,38,.08)';
export const SHADOW_OVERLAY = '0 16px 40px rgba(22,27,38,.16)';

const FOCUS_RING = '0 0 0 3px rgba(26,43,76,.35)';

/** the header band's height, so the home hero can continue its wave pattern */
export const NAVBAR_HEIGHT = { xs: 56, md: 72 };

/** widest the page content gets (1312px plus the side padding) */
export const CONTENT_MAX_WIDTH = 1376;

/** the seigaiha wave pattern used on the header band */
export const SEIGAIHA_BACKGROUND = {
  backgroundColor: COLORS.indigo,
  backgroundImage: [
    `radial-gradient(circle at 100% 150%, ${COLORS.indigo} 24%, ${COLORS.indigoWave} 24%, ${COLORS.indigoWave} 28%, ${COLORS.indigo} 28%, ${COLORS.indigo} 36%, ${COLORS.indigoWave} 36%, ${COLORS.indigoWave} 40%, transparent 40%)`,
    `radial-gradient(circle at 0 150%, ${COLORS.indigo} 24%, ${COLORS.indigoWave} 24%, ${COLORS.indigoWave} 28%, ${COLORS.indigo} 28%, ${COLORS.indigo} 36%, ${COLORS.indigoWave} 36%, ${COLORS.indigoWave} 40%, transparent 40%)`,
    `radial-gradient(circle at 50% 100%, ${COLORS.indigoWave} 10%, ${COLORS.indigo} 10%, ${COLORS.indigo} 23%, ${COLORS.indigoWave} 23%, ${COLORS.indigoWave} 30%, ${COLORS.indigo} 30%, ${COLORS.indigo} 43%, ${COLORS.indigoWave} 43%, ${COLORS.indigoWave} 50%, ${COLORS.indigo} 50%, ${COLORS.indigo} 63%, ${COLORS.indigoWave} 63%, ${COLORS.indigoWave} 71%, transparent 71%)`,
    `radial-gradient(circle at 100% 50%, ${COLORS.indigoWave} 5%, ${COLORS.indigo} 5%, ${COLORS.indigo} 15%, ${COLORS.indigoWave} 15%, ${COLORS.indigoWave} 20%, ${COLORS.indigo} 20%, ${COLORS.indigo} 29%, ${COLORS.indigoWave} 29%, ${COLORS.indigoWave} 34%, ${COLORS.indigo} 34%, ${COLORS.indigo} 44%, ${COLORS.indigoWave} 44%, ${COLORS.indigoWave} 49%, transparent 49%)`,
    `radial-gradient(circle at 0 50%, ${COLORS.indigoWave} 5%, ${COLORS.indigo} 5%, ${COLORS.indigo} 15%, ${COLORS.indigoWave} 15%, ${COLORS.indigoWave} 20%, ${COLORS.indigo} 20%, ${COLORS.indigo} 29%, ${COLORS.indigoWave} 29%, ${COLORS.indigoWave} 34%, ${COLORS.indigo} 34%, ${COLORS.indigo} 44%, ${COLORS.indigoWave} 44%, ${COLORS.indigoWave} 49%, transparent 49%)`,
  ].join(', '),
  backgroundSize: '72px 36px',
} as const;

const baseTheme = createTheme({
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 900,
      lg: 1200,
      xl: 1536,
    },
  },
});

const { up } = baseTheme.breakpoints;

/** MUI needs 25 shadows: the design uses three */
const shadows = [
  'none',
  SHADOW_CARD,
  SHADOW_RAISED,
  SHADOW_OVERLAY,
  ...Array(21).fill(SHADOW_OVERLAY),
] as Shadows;

const theme = createTheme(baseTheme, {
  palette: {
    primary: {
      main: COLORS.indigo,
      dark: COLORS.indigoDark,
      light: COLORS.indigoLight,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: COLORS.plum,
      dark: COLORS.plumDark,
      light: COLORS.plumLight,
      contrastText: '#FFFFFF',
    },
    error: { main: COLORS.error },
    sakura: COLORS.sakura,
    nezumi: COLORS.nezumi,
    nezumiText: COLORS.nezumiText,
    background: { default: COLORS.page, paper: COLORS.paper },
    text: {
      primary: COLORS.text,
      secondary: COLORS.textSecondary,
      disabled: COLORS.disabledText,
    },
    divider: COLORS.divider,
    action: {
      disabled: COLORS.disabledText,
      disabledBackground: COLORS.disabledBg,
    },
  },
  shape: { borderRadius: 10 },
  shadows,
  typography: {
    fontFamily: BODY_FONT,
    h1: {
      fontFamily: HEADING_FONT,
      fontWeight: 700,
      fontSize: '1.875rem',
      lineHeight: '38px',
      letterSpacing: '-0.01em',
      [up('md')]: { fontSize: '2.75rem', lineHeight: '52px' },
    },
    h2: {
      fontFamily: HEADING_FONT,
      fontWeight: 700,
      fontSize: '1.5rem',
      lineHeight: '32px',
      letterSpacing: 0,
      [up('md')]: { fontSize: '1.875rem', lineHeight: '38px' },
    },
    h3: {
      fontFamily: HEADING_FONT,
      fontWeight: 700,
      fontSize: '1.25rem',
      lineHeight: '28px',
      letterSpacing: 0,
      [up('md')]: { fontSize: '1.5rem', lineHeight: '32px' },
    },
    subtitle1: {
      fontWeight: 700,
      fontSize: '1rem',
      lineHeight: '24px',
      [up('md')]: { fontSize: '1.0625rem' },
    },
    subtitle2: { fontWeight: 700, fontSize: '0.875rem', lineHeight: '22px' },
    body1: {
      fontSize: '1rem',
      lineHeight: '26px',
      [up('md')]: { lineHeight: '27px' },
    },
    body2: { fontSize: '0.875rem', lineHeight: '22px' },
    button: {
      fontWeight: 700,
      fontSize: '0.9375rem',
      lineHeight: '20px',
      textTransform: 'none',
    },
    overline: {
      fontWeight: 700,
      fontSize: '0.75rem',
      lineHeight: '16px',
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
    },
    caption: { fontWeight: 500, fontSize: '0.8125rem', lineHeight: '18px' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundColor: COLORS.page },
        // plain links only: 'a:hover' outranks MUI's single-class button
        // styles, so it turned a contained Button rendered as a link
        // (component={RouterLink}) indigo-on-indigo on hover
        'a:not(.MuiButtonBase-root)': { color: COLORS.indigo },
        'a:not(.MuiButtonBase-root):hover': { color: COLORS.indigoDark },
      },
    },
    MuiButtonBase: {
      defaultProps: { disableRipple: false },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          height: 48,
          padding: '0 22px',
          borderRadius: 10,
          whiteSpace: 'nowrap',
          '&.Mui-focusVisible': { boxShadow: FOCUS_RING },
        },
        sizeSmall: { height: 44, padding: '0 16px' },
        sizeLarge: { height: 52, fontSize: '1rem' },
        outlined: {
          borderWidth: 1.5,
          backgroundColor: COLORS.paper,
          '&:hover': { borderWidth: 1.5 },
        },
        outlinedPrimary: {
          borderColor: COLORS.indigo,
          '&:hover': {
            backgroundColor: COLORS.indigoLight,
            borderColor: COLORS.indigoDark,
          },
        },
        text: { padding: '0 14px' },
        textPrimary: {
          '&:hover': { backgroundColor: COLORS.indigoLight },
        },
        contained: {
          '&.Mui-disabled': {
            color: COLORS.disabledText,
            backgroundColor: COLORS.disabledBg,
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: 44,
          minHeight: 44,
          borderRadius: 10,
          '&.Mui-focusVisible': { boxShadow: FOCUS_RING },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: { borderRadius: 16 },
        outlined: { borderColor: COLORS.divider, boxShadow: SHADOW_CARD },
      },
    },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: {
        root: {
          borderRadius: 16,
          borderColor: COLORS.divider,
          boxShadow: SHADOW_CARD,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 999, fontWeight: 700, fontSize: '0.875rem' },
        colorPrimary: {
          backgroundColor: COLORS.indigoLight,
          color: COLORS.indigo,
        },
        colorSecondary: {
          backgroundColor: COLORS.plumLight,
          color: COLORS.plumDark,
        },
        deleteIconColorPrimary: {
          color: COLORS.indigo,
          '&:hover': { color: COLORS.indigoDark },
        },
      },
    },
    // labels sit above the field: always shrunk, no notch in the outline
    MuiInputLabel: {
      defaultProps: { shrink: true },
      styleOverrides: {
        root: {
          position: 'relative',
          transform: 'none',
          marginBottom: 6,
          fontSize: '0.875rem',
          lineHeight: '20px',
          fontWeight: 700,
          color: COLORS.text,
          overflow: 'visible',
          whiteSpace: 'normal',
          '&.Mui-focused': { color: COLORS.text },
          '&.Mui-error': { color: COLORS.text },
          '&.Mui-disabled': { color: COLORS.disabledText },
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        asterisk: { color: COLORS.plumDark },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: { marginLeft: 0, marginRight: 0, fontSize: '0.8125rem' },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: COLORS.paper,
          '&:hover:not(.Mui-disabled):not(.Mui-focused) .MuiOutlinedInput-notchedOutline':
            { borderColor: COLORS.indigo },
          '&.Mui-focused': { boxShadow: FOCUS_RING },
          '&.Mui-disabled': { backgroundColor: COLORS.disabledBg },
        },
        input: { padding: '12.5px 14px' },
        notchedOutline: {
          top: 0,
          borderColor: COLORS.inputBorder,
          '& legend': { display: 'none' },
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        inputRoot: {
          minHeight: 48,
          '&.MuiOutlinedInput-root': { padding: '5px 39px 5px 9px' },
        },
        paper: { boxShadow: SHADOW_OVERLAY, borderRadius: 10 },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { boxShadow: SHADOW_OVERLAY, borderRadius: 10 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 16, boxShadow: SHADOW_OVERLAY },
      },
    },
    MuiLinearProgress: {
      defaultProps: { color: 'secondary' },
      styleOverrides: {
        root: {
          height: 6,
          borderRadius: 999,
          backgroundColor: COLORS.plumLight,
        },
        bar: { borderRadius: 999 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: COLORS.tooltip,
          fontSize: '0.8125rem',
          fontWeight: 500,
          borderRadius: 6,
          padding: '6px 10px',
        },
        arrow: { color: COLORS.tooltip },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: COLORS.innerRule },
        head: {
          fontWeight: 700,
          fontSize: '0.8125rem',
          color: COLORS.textSecondary,
          backgroundColor: '#F7F8FA',
        },
      },
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: COLORS.divider } },
    },
    MuiSkeleton: {
      styleOverrides: { root: { backgroundColor: COLORS.nezumi } },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 48,
          textTransform: 'none',
          fontWeight: 500,
          color: COLORS.textSecondary,
          '&.Mui-selected': { color: COLORS.indigo, fontWeight: 700 },
        },
      },
    },
    MuiTabs: {
      defaultProps: { indicatorColor: 'secondary' },
    },
  },
});

export default theme;
