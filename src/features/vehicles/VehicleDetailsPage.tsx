import React from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
const VehicleDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Vehicle Details
      </Typography>
      <Typography variant="body1">
        Details for vehicle ID: {id}
      </Typography>
    </Box>
  );
};

export default VehicleDetailsPage;
