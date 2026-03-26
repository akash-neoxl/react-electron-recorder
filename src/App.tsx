import { CssBaseline, ThemeProvider } from '@mui/material';
import theme from './styles/theme';
import { RecordingProvider } from './context/RecordingContext';
import { AppProvider } from './context/AppContext';
import HomePage from './pages/HomePage/HomePage';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RecordingProvider>
        <AppProvider>
          <HomePage />
        </AppProvider>
      </RecordingProvider>
    </ThemeProvider>
  );
}
