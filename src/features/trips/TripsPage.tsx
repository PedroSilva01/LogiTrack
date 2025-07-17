import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';
const TripsPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg">
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Trips
          </Typography>
          <Button 
            variant="contained" 
            color="primary"
            onClick={() => navigate('/trips/create')}
          >
            New Trip
          </Button>
        </Box>
        <Typography variant="body1">
          Your trips will be listed here.
        </Typography>
      </Box>
    </Container>
  );
};

export default TripsPage;
