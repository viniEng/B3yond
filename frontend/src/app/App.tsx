import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { Navbar } from '../shared/components/Navbar';
import AppRoutes from './routes';
import theme from './theme';

export const App = () => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <BrowserRouter>
      <Navbar />
      <AppRoutes />
    </BrowserRouter>
  </ThemeProvider>
);

export default App;
