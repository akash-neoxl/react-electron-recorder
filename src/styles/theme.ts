import { createTheme } from '@mui/material/styles';

export const gapStd = 16;
export const gapHalf = 8;
export const gapQuarter = 4;

const primary = {
  main: '#6A89A7',
  light: '#8FAFC7',
  dark: '#4A6888',
  contrastText: '#ffffff',
};

const theme = createTheme({
  palette: {
    mode: 'light',
    primary,
    secondary: primary,
    error: {
      main: '#d32f2f',
    },
    text: {
      primary: '#1a1a1a',
      secondary: '#6b6b6b',
      disabled: '#9e9e9e',
    },
    background: {
      default: '#ffffff',
      paper: '#fafafa',
    },
    divider: '#e0e0e0',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", sans-serif',
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          '&.Mui-checked': {
            color: '#6A89A7',
            '& + .MuiSwitch-track': {
              backgroundColor: '#6A89A7',
            },
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: '#6A89A7',
          '&.Mui-disabled': {
            color: '#e0e0e0',
          },
        },
      },
    },
  },
});

export default theme;