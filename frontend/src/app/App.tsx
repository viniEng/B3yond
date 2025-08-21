import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import RootLayout from './RootLayout';
import LoginPage from '../features/auth/pages/Login';
import HomePage from './screens/AppHome';
import ProfilePage from '../features/profile/pages/ProfilePage';
import RequireAuth from '../features/auth/components/RequireAuth';
import ProfileGate from '../features/profile/components/ProfileGate';
import SignupPage from '../features/auth/pages/Signup';
import NovaIniciativaPage from '../features/iniciativas/pages/CadastroIniciativas'
import DetalheIniciativaPage from '../features/iniciativas/pages/DetalheIniciativa';
import InitivativePage from '../features/iniciativas/pages/MinhasIniciativas';

import IdeasFeedPage from "../features/ideias/pages/IdeasFeedPage";
import IdeaDetailPage from "../features/ideias/pages/IdeaDetailPage";

import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import GestaoIniciativas from '../features/iniciativas/pages/GestaoIniciativas';
import GerenciarPortifolio from '../features/iniciativas/pages/GerenciarPortifolio';
import GerenciarPorIniciativa from '../features/iniciativas/pages/GerenciarPorIniciativa';

import MyAchievementsPage from "../features/gamificacao/pages/MyAchievementsPage";



const theme = createTheme({
  palette: { mode: 'light' },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: [
      'Inter',
      'Roboto',
      'Helvetica',
      'Arial',
      'sans-serif',
    ].join(','),
    fontWeightBold: 800,
  },
});

const router = createBrowserRouter([
  {
    element: <RootLayout />, 
    children: [
      { path: '/', element: <Navigate to="/app" replace /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> }, 
      { path: '/forum', element: <IdeasFeedPage />}, 
      { path: '/ideias/:id', element: <IdeaDetailPage />},  
      { path: '/profile', element: <MyAchievementsPage />}, 
      {
        path: '/app',
        element: (
          
              <HomePage />
            
        ),
      },
      {
        path: '/iniciativas',
        element: (
          
              <InitivativePage />
            
        ),
      },
      {
        path: '/iniciativas/nova',
        element: (
          
              <NovaIniciativaPage />
            
        ),
      }, 
      {
        path: '/iniciativas/:id',
        element: (
          
              <DetalheIniciativaPage />
            
        ),
      },
      {
        path: '/profile',
        element: (
          
            <ProfilePage />
         
        ),
      },
            {
        path: '/gerenciar-portifolio',
        element: (
          
            <GerenciarPortifolio />
         
        ),
      },
      {
        path: '/gerenciar-portifolio/gerenciar-iniciativas',
        element: (
          
            <GestaoIniciativas />
         
        ),
      },
            {
        path: '/gerenciar-portifolio/gerenciar-iniciativas/:title',
        element: (
          
            <GerenciarPorIniciativa />
         
        ),
      },
    ],
  },
]);

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}
