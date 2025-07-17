import React from 'react';
import { Box, Typography } from '@mui/material';
const VehiclesPage: React.FC = () => {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Vehicles
      </Typography>
      <Typography variant="body1">
        Vehicles management page content will be displayed here.
      </Typography>
    </Box>
  );
};

export default VehiclesPage;
