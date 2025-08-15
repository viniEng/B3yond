import { Box, Breadcrumbs, Link, Typography } from '@mui/material';
import { useLocation, Link as RouterLink } from 'react-router-dom';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

const PageHeader = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <Box sx={{ backgroundColor: '#001769', p: 4}}>
      {/* Breadcrumb */}
      <Breadcrumbs
        aria-label="breadcrumb"
        separator={<NavigateNextIcon fontSize="small" sx={{ color: '#B0B8D1' }} />}
        sx={{
          color: '#B0B8D1',
          pl: { xs: 1, sm: 2, md: 4 },
        }}
      >
        <Link component={RouterLink} to="/" underline="hover" sx={{ color: '#B0B8D1' }}>
          Home
        </Link>
        {pathnames.map((value, index) => {
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          return isLast ? (
            <Typography key={to} sx={{ color: '#B0B8D1' }}>
              {value.charAt(0).toUpperCase() + value.slice(1)}
            </Typography>
          ) : (
            <Link
              component={RouterLink}
              to={to}
              key={to}
              underline="hover"
              sx={{ color: '#B0B8D1' }}
            >
              {value.charAt(0).toUpperCase() + value.slice(1)}
            </Link>
          );
        })}
      </Breadcrumbs>

      {/* Título */}
      <Typography
        variant="h4"
        sx={{
          color: '#FFFFFF',
          fontWeight: 'bold',
          mt: 1,
          pl: { xs: 1, sm: 2, md: 4 },
        }}
      >
        {pathnames.length > 0
          ? pathnames[pathnames.length - 1].charAt(0).toUpperCase() +
            pathnames[pathnames.length - 1].slice(1)
          : 'Home'}
      </Typography>
    </Box>
  );
};

export default PageHeader;
