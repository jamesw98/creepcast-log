import { createTheme } from '@mui/material/styles';
import '@fontsource/libre-franklin/400.css';
import '@fontsource/libre-franklin/600.css';
import '@fontsource/zilla-slab/600.css';
import '@fontsource/zilla-slab/700.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/courier-prime/700.css';

const SLAB = '"Zilla Slab", Rockwell, Georgia, serif';
export const STAMP = '"Courier Prime", "Courier New", monospace';

/** The library checkout card that logged episodes are written on. */
export const CARD = { paper: '#e4e2de', ink: '#1f1e1d', faint: '#5a5754', rule: '#bdb9b3', stamp: '#9b2219' };

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#e2685c', contrastText: '#1a1110' },
    error: { main: '#f08a7e' },
    background: { default: '#181818', paper: '#242424' },
    text: { primary: '#ecebe9', secondary: '#a9a7a4' },
    divider: 'rgba(255, 255, 255, 0.14)',
  },
  shape: { borderRadius: 3 },
  typography: {
    fontFamily: '"Libre Franklin", system-ui, sans-serif',
    h1: { fontFamily: SLAB, fontWeight: 700, fontSize: '1.5rem' },
    h2: { fontFamily: SLAB, fontWeight: 700, fontSize: '1.75rem', lineHeight: 1.15 },
    h3: { fontFamily: SLAB, fontWeight: 600, fontSize: '1.1rem', lineHeight: 1.25 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiRating: { styleOverrides: { iconFilled: { color: '#e2685c' }, iconHover: { color: '#f08a7e' } } },
  },
});
