import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Container, Paper, Divider } from '@mui/material';
const TripDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg">
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Trip Details
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button 
              variant="outlined" 
              onClick={() => navigate(-1)}
            >
              Back
            </Button>
            <Button 
              variant="contained" 
              color="primary"
              onClick={() => navigate(`/trips/edit/${id}`)}
            >
              Edit
            </Button>
          </Box>
        </Box>
        
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Trip ID: {id}
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Typography variant="body1">
            Detailed information about the trip will be displayed here.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default TripDetailsPage;
