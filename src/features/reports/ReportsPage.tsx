import { useState  } from 'react';
import { 
  Box, 
  Typography, 
  Container, 
  Paper, 
  Grid, 
  Card, 
  CardContent, 
  Button,
  MenuItem,
  TextField,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

// Sample data for the reports
const monthlyData = [
  { name: 'Jan', trips: 4, distance: 240 },
  { name: 'Feb', trips: 3, distance: 180 },
  { name: 'Mar', trips: 5, distance: 300 },
  { name: 'Apr', trips: 2, distance: 120 },
  { name: 'May', trips: 6, distance: 360 },
  { name: 'Jun', trips: 4, distance: 240 },
];

const vehicleData = [
  { name: 'Truck A', trips: 8, distance: 480 },
  { name: 'Van B', trips: 6, distance: 360 },
  { name: 'Car C', trips: 4, distance: 240 },
  { name: 'Truck D', trips: 3, distance: 180 },
];

const ReportsPage: React.FC = () => {
  const [reportType, setReportType] = useState('monthly');
  const [timeRange, setTimeRange] = useState('6months');

  const handleReportTypeChange = (event: SelectChangeEvent) => {
    setReportType(event.target.value);
  };

  const handleTimeRangeChange = (event: SelectChangeEvent) => {
    setTimeRange(event.target.value);
  };

  return (
    <Container maxWidth="xl">
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h4" component="h1">
            Reports
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <FormControl variant="outlined" size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Report Type</InputLabel>
              <Select
                value={reportType}
                onChange={handleReportTypeChange}
                label="Report Type"
              >
                <MenuItem value="monthly">Monthly Overview</MenuItem>
                <MenuItem value="vehicles">Vehicle Usage</MenuItem>
                <MenuItem value="trips">Trip Analysis</MenuItem>
              </Select>
            </FormControl>
            <FormControl variant="outlined" size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Time Range</InputLabel>
              <Select
                value={timeRange}
                onChange={handleTimeRangeChange}
                label="Time Range"
              >
                <MenuItem value="week">Last Week</MenuItem>
                <MenuItem value="month">Last Month</MenuItem>
                <MenuItem value="3months">Last 3 Months</MenuItem>
                <MenuItem value="6months">Last 6 Months</MenuItem>
                <MenuItem value="year">Last Year</MenuItem>
              </Select>
            </FormControl>
            <Button variant="contained" color="primary">
              Export PDF
            </Button>
          </Box>
        </Box>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Typography variant="h6" gutterBottom>
                {reportType === 'monthly' && 'Monthly Trips Overview'}
                {reportType === 'vehicles' && 'Vehicle Usage'}
                {reportType === 'trips' && 'Trip Analysis'}
              </Typography>
              <Box sx={{ height: 400, mt: 3 }}>
                <ResponsiveContainer width="100%" height="100%">
                  {reportType === 'monthly' || reportType === 'trips' ? (
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="trips" fill="#8884d8" name="Number of Trips" />
                      <Bar dataKey="distance" fill="#82ca9d" name="Distance (km)" />
                    </BarChart>
                  ) : (
                    <LineChart data={vehicleData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="trips" stroke="#8884d8" name="Trips" />
                      <Line type="monotone" dataKey="distance" stroke="#82ca9d" name="Distance (km)" />
                    </LineChart>
                  )}
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>Total Trips</Typography>
                  <Typography variant="h4">24</Typography>
                  <Typography variant="body2" color="textSecondary">+12% from last period</Typography>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>Total Distance</Typography>
                  <Typography variant="h4">1,440 km</Typography>
                  <Typography variant="body2" color="textSecondary">+8% from last period</Typography>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent>
                  <Typography color="textSecondary" gutterBottom>Active Vehicles</Typography>
                  <Typography variant="h4">4</Typography>
                  <Typography variant="body2" color="textSecondary">2 in use</Typography>
                </CardContent>
              </Card>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default ReportsPage;
