import React from 'react';
import { Box, Typography, Container, Avatar, Paper, Button } from '@mui/material';
const ProfilePage: React.FC = () => {
  // In a real app, this would come from your auth context or API
  const user = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    avatar: '',
    role: 'Administrator',
    lastLogin: new Date().toLocaleDateString(),
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          My Profile
        </Typography>
        
        <Paper sx={{ p: 4, maxWidth: 600, mx: 'auto' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
            <Avatar 
              sx={{ 
                width: 120, 
                height: 120, 
                mb: 2,
                bgcolor: 'primary.main',
                fontSize: '3rem'
              }}
            >
              {user.name.charAt(0).toUpperCase()}
            </Avatar>
            <Typography variant="h5">{user.name}</Typography>
            <Typography color="textSecondary">{user.email}</Typography>
            <Typography color="textSecondary" variant="body2" sx={{ mt: 1 }}>
              {user.role} • Last login: {user.lastLogin}
            </Typography>
          </Box>
          
          <Box sx={{ mt: 4 }}>
            <Button 
              variant="contained" 
              color="primary" 
              fullWidth
              sx={{ mb: 2 }}
            >
              Edit Profile
            </Button>
            <Button 
              variant="outlined" 
              color="primary" 
              fullWidth
            >
              Change Password
            </Button>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default ProfilePage;
