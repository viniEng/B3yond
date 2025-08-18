import React from 'react';
import { Box } from '@mui/material';
import { Navbar } from '../../shared/components/Navbar';
import { PageHeader } from '../../shared/components/PageHeader';
import { InitiativesSection } from '../../shared/components/Home/InitiativesSection';
import { IdeasSection } from '../../shared/components/Home/IdeasSection';
import { InnovatorsSection } from '../../shared/components/Home/InnovatorsSection';

const AppHome: React.FC = () => {
  return (
    <Box>
      <Navbar />
      <PageHeader />
      <InitiativesSection />
      <IdeasSection />
      <InnovatorsSection />
    </Box>
  );
};

export default AppHome;
