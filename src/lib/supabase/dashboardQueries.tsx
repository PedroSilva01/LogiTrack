import { type ReactNode } from 'react';
import { supabase } from '../customSupabaseClient';
export const fetchDashboardData = async () => {
  try {
    // Fetch vehicles
    const { data: vehicles, error: vehiclesError } = await supabase
      .from('vehicles')
      .select('*');

    if (vehiclesError) throw vehiclesError;

    // Fetch maintenance records ordered by scheduled_date (most recent first)
    const { data: maintenanceRecords, error: maintenanceError } = await supabase
      .from('maintenance_records')
      .select('*')
      .order('scheduled_date', { ascending: false });

    if (maintenanceError) {
      console.error('Error fetching maintenance records:', maintenanceError);
      // If there's an error, return just the vehicles with empty maintenance data
      return {
        vehicles: vehicles.map(vehicle => ({
          ...vehicle,
          ultima_manutencao: null,
          proxima_manutencao: null,
          status_manutencao: 'indisponivel'
        })),
        maintenanceStats: {
          total: 0,
          pending: 0,
          completed: 0,
          overdue: 0
        }
      };
    }

    // Log available columns if we have records
    if (maintenanceRecords && maintenanceRecords.length > 0) {
      console.log('Maintenance records sample:', maintenanceRecords[0]);
      console.log('Available columns:', Object.keys(maintenanceRecords[0]));
    } else {
      console.log('No maintenance records found');
    }

    // Process vehicle data with maintenance records
    const today = new Date();
    const processedVehicles = vehicles.map(vehicle => {
      // Find maintenance records for this vehicle
      const vehicleMaintenance = maintenanceRecords
        .filter(record => record.vehicle_id === vehicle.id);

      const lastMaintenance = vehicleMaintenance[0] || null;
      const nextScheduledMaintenance = vehicleMaintenance.find(
        record => record.status === 'Agendada' || record.status === 'scheduled' || record.status === 'pending'
      );
      
      // Calculate maintenance statistics
      const maintenanceStats = {
        total: vehicleMaintenance.length,
        pending: vehicleMaintenance.filter(record => 
          record.status === 'Agendada' || record.status === 'scheduled' || record.status === 'pending'
        ).length,
        completed: vehicleMaintenance.filter(record => 
          record.status === 'Concluída' || record.status === 'completed' || record.status === 'Concluida'
        ).length,
        overdue: vehicleMaintenance.filter(record => {
          if ((record.status === 'Agendada' || record.status === 'scheduled' || record.status === 'pending') && record.scheduled_date) {
            return new Date(record.scheduled_date) < today;
          }
          return false;
        }).length
      };

      // Determine maintenance status
      let maintenanceStatus = 'disponivel'; // Default status
      
      if (lastMaintenance) {
        if (lastMaintenance.status === 'Concluída' || lastMaintenance.status === 'completed' || lastMaintenance.status === 'Concluida') {
          if (nextScheduledMaintenance?.scheduled_date && new Date(nextScheduledMaintenance.scheduled_date) < today) {
            maintenanceStatus = 'atrasada';
          } else {
            maintenanceStatus = 'disponivel';
          }
        } else if (lastMaintenance.status === 'Agendada' || lastMaintenance.status === 'scheduled' || lastMaintenance.status === 'pending') {
          maintenanceStatus = 'em_andamento';
        }
      } else {
        maintenanceStatus = 'sem_registro';
      }

      return {
        ...vehicle,
        ultima_manutencao: lastMaintenance?.completion_date || lastMaintenance?.scheduled_date || null,
        proxima_manutencao: nextScheduledMaintenance?.scheduled_date || null,
        status_manutencao: maintenanceStatus,
        maintenance_records: vehicleMaintenance
      };
    });

    // Calculate statistics
    const totalVehicles = processedVehicles.length;
    const inRouteCount = processedVehicles.filter(v => 
      v.status === 'Em rota' || v.status === 'Descarregando'
    ).length;
    const maintenanceCount = processedVehicles.filter(v => 
      v.status === 'Em manutenção' || v.status === 'Em Manutenção'
    ).length;
    const availableCount = processedVehicles.filter(v => 
      v.status === 'Disponível' || v.status === 'Disponivel'
    ).length;

    // Get recent vehicles (last 5 updated)
    const recentVehicles = [...processedVehicles]
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
      .slice(0, 5)
      .map(vehicle => ({
        id: vehicle.id,
        name: vehicle.modelo || 'Veículo sem nome',
        plate: vehicle.placa || 'SEM PLACA',
        status: vehicle.status || 'Indisponível',
        lastMaintenance: vehicle.ultima_manutencao 
          ? new Date(vehicle.ultima_manutencao).toLocaleDateString('pt-BR')
          : 'N/A',
        nextMaintenance: vehicle.proxima_manutencao
          ? new Date(vehicle.proxima_manutencao).toLocaleDateString('pt-BR')
          : 'N/A'
      }));

    // Calculate monthly maintenance count (last 6 months)
    const monthlyMaintenance = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (5 - i));
      const month = date.toLocaleString('pt-BR', { month: 'short' });
      const year = date.getFullYear();
      const monthKey = `${month}/${year}`;
      
      const count = processedVehicles.filter(vehicle => {
        if (!vehicle.ultima_manutencao) return false;
        const maintenanceDate = new Date(vehicle.ultima_manutencao);
        return (
          maintenanceDate.getMonth() === date.getMonth() &&
          maintenanceDate.getFullYear() === date.getFullYear()
        );
      }).length;

      return { month: monthKey, count };
    });

    // Calculate vehicle status distribution for pie chart
    const statusCounts = processedVehicles.reduce((acc, vehicle) => {
      const status = vehicle.status || 'Indisponível';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    const statusData = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
      percentage: Math.round((count / totalVehicles) * 100) || 0
    }));

    return {
      totalVehicles,
      inRouteCount,
      maintenanceCount,
      availableCount,
      recentVehicles,
      monthlyMaintenance,
      statusData
    };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    throw error;
  }
};
