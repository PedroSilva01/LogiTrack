import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { supabase } from '../lib/customSupabaseClient';
import { useAuth } from './SupabaseAuthContext';
import { useNotification } from './NotificationContext';
import { 
  TRIP_STATUS, 
  VEHICLE_STATUS, 
  DRIVER_STATUS, 
  mapTripToVehicleStatus, 
  mapTripToDriverStatus,
  normalizeStatus
} from '@/utils/statusUtils';

const DataContext = createContext(undefined);

// Cache for subscriptions to prevent multiple subscriptions
const subscriptionCache = new Map();

const DataProvider = ({ children }) => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [documents, setDocuments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const isMounted = useRef(true);

  const fetchData = useCallback(async () => {
    if (!user) {
      setDocuments([]);
      setVehicles([]);
      setDrivers([]);
      setTrips([]);
      setMaintenanceRecords([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // First, fetch all the data we need
      const [docs, vehs, drvs, trps, maints] = await Promise.all([
        supabase.from('documents').select('*').eq('user_id', user.id),
        supabase.from('vehicles').select('*').eq('user_id', user.id),
        supabase.from('drivers').select('*').eq('user_id', user.id),
        supabase
          .from('trips')
          .select(`
            *,
            vehicles:vehicle_id (*),
            drivers:driver_id (*),
            contracts:contract_id!inner (*, clients:client_id (name))
          `)
          .eq('user_id', user.id),
        supabase.from('maintenance_records').select('*').eq('user_id', user.id),
      ]);

      if (docs.error) throw docs.error;
      if (vehs.error) throw vehs.error;
      if (drvs.error) throw drvs.error;
      if (trps.error) throw trps.error;
      if (maints.error) throw maints.error;

      // Process trips to properly handle nested data
      const processedTrips = (trps.data || []).map(trip => {
        // Safely extract vehicle and driver data
        const vehicleData = Array.isArray(trip.vehicle_id) ? trip.vehicle_id[0] : trip.vehicle_id;
        const driverData = Array.isArray(trip.driver_id) ? trip.driver_id[0] : trip.driver_id;
        
        // Process contract data
        let contractData = null;
        if (trip.contracts) {
          const contract = Array.isArray(trip.contracts) ? trip.contracts[0] : trip.contracts;
          if (contract) {
            contractData = {
              ...contract,
              client_name: contract.clients?.name || 'Cliente não especificado'
            };
            // Remove the nested clients object to avoid confusion
            delete contractData.clients;
          }
        }
        
        return {
          ...trip,
          vehicles: vehicleData || null,
          drivers: driverData || null,
          contracts: contractData,
          // Keep the original IDs for backward compatibility
          vehicle_id: vehicleData?.id || trip.vehicle_id,
          driver_id: driverData?.id || trip.driver_id,
          contract_id: contractData?.id || trip.contract_id
        };
      });

      setDocuments(docs.data || []);
      setVehicles(vehs.data || []);
      setDrivers(drvs.data || []);
      setTrips(processedTrips);
      setMaintenanceRecords(maints.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!user) return;
    
    // Setup subscriptions
    const setupSubscriptions = async () => {
      // Only set up subscriptions once
      if (subscriptionCache.has('initialized')) return;
      subscriptionCache.set('initialized', true);
      
      // Subscribe to vehicle changes
      const vehicleSubscription = supabase
        .channel('vehicles_changes')
        .on('postgres_changes', 
          { 
            event: '*', 
            schema: 'public', 
            table: 'vehicles',
            filter: `user_id=eq.${user.id}`
          }, 
          (payload) => {

            if (!isMounted.current) return;
            
            setVehicles(currentVehicles => {
              const existing = currentVehicles.find(v => v.id === payload.new.id);
              
              if (payload.eventType === 'DELETE') {
                return currentVehicles.filter(v => v.id !== payload.old.id);
              }
              
              if (existing) {
                return currentVehicles.map(v => 
                  v.id === payload.new.id ? { ...v, ...payload.new } : v
                );
              }
              
              return [...currentVehicles, payload.new];
            });
            
            // Show notification for updates
            if (payload.eventType === 'UPDATE') {
              addNotification({
                type: 'success',
                title: 'Veículo Atualizado',
                message: `Status do veículo atualizado para: ${payload.new.status}`,
                duration: 5000
              });
            }
          }
        )
        .subscribe();
      
      // Subscribe to trip changes
      const tripSubscription = supabase
        .channel('trips_changes')
        .on('postgres_changes', 
          { 
            event: '*', 
            schema: 'public', 
            table: 'trips',
            filter: `user_id=eq.${user.id}`
          }, 
          async (payload) => {

            if (!isMounted.current) return;
            
            // Refetch the trip with related data
            if (['INSERT', 'UPDATE'].includes(payload.eventType)) {
              const { data: tripWithRelations } = await supabase
                .from('trips')
                .select(`
                  *,
                  vehicle_id (*),
                  driver_id (*),
                  contract_id (*, clients:client_id (name))
                `)
                .eq('id', payload.new.id)
                .single();
                
              if (tripWithRelations) {
                // Process contract data if it exists
                let contractData = null;
                if (tripWithRelations.contract_id) {
                  const contract = Array.isArray(tripWithRelations.contract_id) 
                    ? tripWithRelations.contract_id[0] 
                    : tripWithRelations.contract_id;
                  
                  if (contract) {
                    contractData = {
                      ...contract,
                      client_name: contract.clients?.name || 'Cliente não especificado'
                    };
                    delete contractData.clients;
                  }
                }
                
                setTrips(currentTrips => {
                  const existing = currentTrips.find(t => t.id === tripWithRelations.id);
                  
                  if (existing) {
                    return currentTrips.map(t => 
                      t.id === tripWithRelations.id 
                        ? { 
                            ...tripWithRelations,
                            vehicles: tripWithRelations.vehicle_id,
                            drivers: tripWithRelations.driver_id,
                            contracts: contractData,
                            contract_id: contractData?.id || tripWithRelations.contract_id
                          } 
                        : t
                    );
                  }
                  
                  return [
                    ...currentTrips, 
                    {
                      ...tripWithRelations,
                      vehicles: tripWithRelations.vehicle_id,
                      drivers: tripWithRelations.driver_id,
                      contracts: contractData,
                      contract_id: contractData?.id || tripWithRelations.contract_id
                    }
                  ];
                });
                
                // Show notification for updates
                if (payload.eventType === 'UPDATE') {
                  addNotification({
                    type: 'success',
                    title: 'Viagem Atualizada',
                    message: `Status da viagem atualizado para: ${tripWithRelations.status}`,
                    duration: 5000
                  });
                }
              }
            } else if (payload.eventType === 'DELETE') {
              setTrips(currentTrips => 
                currentTrips.filter(t => t.id !== payload.old.id)
              );
              
              addNotification({
                type: 'info',
                title: 'Viagem Removida',
                message: 'A viagem foi removida com sucesso',
                duration: 5000
              });
            }
          }
        )
        .subscribe();
      
      // Store subscriptions for cleanup
      subscriptionCache.set('vehicles', vehicleSubscription);
      subscriptionCache.set('trips', tripSubscription);
    };
    
    setupSubscriptions();
    
    // Clean up subscriptions on unmount
    return () => {
      isMounted.current = false;
      subscriptionCache.forEach((subscription, key) => {
        if (key !== 'initialized' && subscription) {
          supabase.removeChannel(subscription);
        }
      });
      subscriptionCache.clear();
    };
  }, [user, addNotification]);
  
  // Initial data fetch
  useEffect(() => {
    fetchData();
    
    return () => {
      isMounted.current = false;
    };
  }, [fetchData]);

  // Add, update, delete functions for each entity
  // These update both Supabase and local state for instant global updates

  // Documents
  const addDocument = async (doc) => {
    const { data, error } = await supabase.from('documents').insert(doc).select();
    if (!error && data) await fetchData();
    return { data, error };
  };
  const updateDocument = async (id, updateData) => {
    const { data, error } = await supabase.from('documents').update(updateData).eq('id', id).select();
    if (!error && data) await fetchData();
    return { data, error };
  };
  const deleteDocument = async (id) => {
    const { error } = await supabase.from('documents').delete().eq('id', id);
    if (!error) await fetchData();
    return { error };
  };

  // Vehicles
  const addVehicle = useCallback(async (vehicleData, plates, documents = []) => {
    // 1. Insert the main vehicle record
    const cleanVehicleData = Object.fromEntries(
      Object.entries(vehicleData).filter(
        ([, v]) => v !== undefined && v !== '' // allow null if your schema allows it
      )
    );
    const { data: vehicleResult, error: vehicleError } = await supabase
      .from('vehicles')
      .insert([cleanVehicleData])
      .select()
      .single();

    if (vehicleError) {
      console.error('Error adding vehicle:', vehicleError);
      return { data: null, error: vehicleError };
    }

    const newVehicle = vehicleResult;

    // 2. Insert vehicle plates
    const plateInsertPromises = plates.map(p => 
      supabase.from('vehicle_plates').insert({ 
        vehicle_id: newVehicle.id, 
        plate_number: p.number 
      })
    );
    const plateResults = await Promise.all(plateInsertPromises);
    const plateErrors = plateResults.map(r => r.error).filter(Boolean);
    if (plateErrors.length > 0) {
      console.error('Error adding plates:', plateErrors);
      // Clean up created vehicle if plates fail
      await supabase.from('vehicles').delete().eq('id', newVehicle.id);
      return { data: null, error: new Error('Falha ao adicionar uma ou mais placas.') };
    }

    // 3. Upload documents and create document records
    const documentInsertPromises = documents.map(async (doc) => {
      const { file, type, expirationDate } = doc;
      const uniqueId = Date.now();
      const fileExt = file.name.split('.').pop();
      const fileName = `vehicles/${newVehicle.id}/${uniqueId}.${fileExt}`;
      
      // Upload the file to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('documents')
        .upload(fileName, file);

      if (uploadError) {
        console.error('Erro ao fazer upload do documento:', uploadError);
        throw new Error(`Falha ao enviar ${file.name}: ${uploadError.message}`);
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName);

      // Create document record in database
      return supabase.from('documents').insert({
        vehicle_id: newVehicle.id,
        user_id: user.id,
        file_url: urlData.publicUrl,
        file_path: fileName,
        type: type || 'Outro',
        name: file.name,
        expiration_date: expirationDate ? new Date(expirationDate).toISOString() : null,
        status: 'Ativo',
        description: type || 'Documento do veículo',
      });
    });

    try {
      if (documents.length > 0) {
        const docResults = await Promise.allSettled(documentInsertPromises);
        const docErrors = docResults
          .filter(result => result.status === 'rejected' || result.value.error)
          .map(result => result.reason || (result.value && result.value.error));
        
        if (docErrors.length > 0) {
          console.error('Alguns documentos não puderam ser processados:', docErrors);
          // We don't fail the entire operation if document upload fails
          // You might want to show a warning to the user instead
        }
      }
    } catch (error) {
      console.error('Erro ao processar documentos:', error);
      // Don't fail the entire operation if document processing fails
      // The vehicle and plates are already saved at this point
    }

    // 4. If all successful, update local state
    // We need to fetch the full new vehicle data with relations to update state correctly
    // For now, we'll just add the core vehicle and refetch everything for simplicity
    // A more optimized approach would be to construct the new vehicle object with all its relations locally
    await fetchData(); // Re-fetch all data to ensure consistency

    return { data: newVehicle, error: null };
  }, [user, fetchData]);

  const updateVehicle = async (id, updateData) => {
    if (!id) {
      const error = new Error('No vehicle ID provided');
      console.error('Cannot update vehicle:', error);
      addNotification({
        type: 'danger',
        title: 'Erro ao Atualizar Veículo',
        message: 'ID do veículo não fornecido',
        duration: 5000
      });
      return { data: null, error };
    }
    
    try {

      const { data, error } = await supabase
        .from('vehicles')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        console.error('Error updating vehicle:', error);
        addNotification({
          type: 'danger',
          title: 'Erro ao Atualizar Veículo',
          message: error.message || 'Não foi possível atualizar o veículo',
          duration: 5000
        });
        return { data: null, error };
      }

      if (data) {
        // Update local state
        setVehicles(prevVehicles => 
          prevVehicles.map(vehicle => 
            vehicle.id === id ? { ...vehicle, ...updateData } : vehicle
          )
        );

        // Show success notification
        if (updateData.status) {
          addNotification({
            type: 'success',
            title: 'Status Atualizado',
            message: `Status do veículo atualizado para: ${updateData.status}`,
            duration: 3000
          });
        } else {
          addNotification({
            type: 'success',
            title: 'Veículo Atualizado',
            message: 'As informações do veículo foram atualizadas com sucesso',
            duration: 3000
          });
        }
      }
      
      return { data, error: null };
    } catch (error) {
      console.error('Unexpected error in updateVehicle:', error);
      addNotification({
        type: 'danger',
        title: 'Erro Inesperado',
        message: 'Ocorreu um erro ao atualizar o veículo',
        duration: 5000
      });
      return { data: null, error };
    }
  };

  const deleteVehicle = async (id) => {
    const { error } = await supabase.from('vehicles').delete().eq('id', id);
    if (!error) await fetchData();
    return { error };
  };

  // Drivers
  const addDriver = async (drv) => {
    const { data, error } = await supabase.from('drivers').insert(drv).select();
    if (!error && data) await fetchData();
    return { data, error };
  };
  const updateDriver = async (id, updateData) => {
    if (!id) {
      console.error('Cannot update driver: No ID provided');
      return { data: null, error: new Error('No driver ID provided') };
    }
    
    try {
      const { data, error } = await supabase
        .from('drivers')
        .update(updateData)
        .eq('id', id)
        .select();
      
      if (error) {
        console.error('Error updating driver:', error);
        return { data: null, error };
      }
      
      // Update local state
      if (data && data.length > 0) {
        setDrivers(prevDrivers => 
          prevDrivers.map(driver => 
            driver.id === id ? { ...driver, ...updateData } : driver
          )
        );
      }
      
      return { data, error: null };
    } catch (error) {
      console.error('Exception in updateDriver:', error);
      return { data: null, error };
    }
  };
  const deleteDriver = async (id) => {
    const { error } = await supabase.from('drivers').delete().eq('id', id);
    if (!error) await fetchData();
    return { error };
  };

  // Function to update driver status based on trip status
  const updateDriverStatus = async (driverId, tripStatus) => {
    if (!driverId) return null;
    
    // Normalize the trip status first
    const normalizedTripStatus = normalizeStatus(tripStatus, 'trip');
    
    // Map trip status to driver status using our utility function
    const newDriverStatus = mapTripToDriverStatus(normalizedTripStatus);
    
    if (!newDriverStatus) {
      console.warn(`No driver status mapping found for trip status: ${tripStatus} (normalized: ${normalizedTripStatus})`);
      return null;
    }
    
    // Update driver status in database
    const { data: updatedDriver, error } = await supabase
      .from('drivers')
      .update({ status: newDriverStatus })
      .eq('id', driverId)
      .select()
      .single();
      
    if (error) {
      console.error('Error updating driver status:', error);
      return null;
    }
    
    // Update local drivers state
    if (updatedDriver) {
      setDrivers(prevDrivers => 
        prevDrivers.map(driver => 
          driver.id === updatedDriver.id ? updatedDriver : driver
        )
      );
    }
    
    return updatedDriver;
  };

  // Trips
  const addTrip = async (trip) => {
    try {
      // First, check if there's a vehicle to update
      let vehicleToUpdate = null;
      if (trip.vehicle_id) {
        const { data: vehicleData } = await supabase
          .from('vehicles')
          .select('*')
          .eq('id', trip.vehicle_id)
          .single();
        vehicleToUpdate = vehicleData;
      }

      // Insert the trip
      const { data, error } = await supabase
        .from('trips')
        .insert(trip)
        .select('*')
        .single();
      
      if (error) throw error;

      // If the trip has a vehicle and status, update the vehicle status
      if (data.vehicle_id && data.status) {
        try {
          // Normalize the trip status
          const normalizedTripStatus = normalizeStatus(data.status, 'trip');
          
          // Map trip status to vehicle status using our utility function
          const vehicleStatus = mapTripToVehicleStatus(normalizedTripStatus);
          
          if (vehicleStatus) {

            
            // First update the database
            const { data: updatedVehicle, error: vehicleError } = await supabase
              .from('vehicles')
              .update({ 
                status: vehicleStatus
              })
              .eq('id', data.vehicle_id)
              .select()
              .single();
              
            if (vehicleError) {
              console.error('Error updating vehicle status:', vehicleError);
            } else if (updatedVehicle) {

              
              // Then update local state
              setVehicles(prevVehicles => {
                const updated = prevVehicles.map(vehicle => 
                  vehicle.id === data.vehicle_id 
                    ? { ...vehicle, status: vehicleStatus }
                    : vehicle
                );

                return updated;
              });
              
              // Force a re-fetch of all data to ensure consistency
              await fetchData();
            }
          } else {
            console.warn(`[addTrip] No vehicle status mapping found for trip status: ${data.status}`);
          }
        } catch (updateError) {
          console.error('[addTrip] Error in vehicle status update process:', updateError);
        }
      }
      
      // If the trip has a driver, update the driver status
      if (data.driver_id && data.status) {
        try {
          await updateDriverStatus(data.driver_id, data.status);
        } catch (driverError) {
          console.error('[addTrip] Error updating driver status:', driverError);
        }
      }

      // Refetch the trip with related data
      const { data: tripWithRelations, error: fetchError } = await supabase
        .from('trips')
        .select(`
          *,
          vehicle_id (*),
          driver_id (*)
        `)
        .eq('id', data.id)
        .single();
      
      if (fetchError) throw fetchError;

      // Process the trip data to match the expected format
      const processedTrip = {
        ...tripWithRelations,
        vehicles: (Array.isArray(tripWithRelations.vehicle_id) ? tripWithRelations.vehicle_id[0] : tripWithRelations.vehicle_id) || null,
        drivers: (Array.isArray(tripWithRelations.driver_id) ? tripWithRelations.driver_id[0] : tripWithRelations.driver_id) || null,
        // Keep the original IDs for backward compatibility
        vehicle_id: tripWithRelations.vehicle_id?.id || tripWithRelations.vehicle_id,
        driver_id: tripWithRelations.driver_id?.id || tripWithRelations.driver_id
      };
      
      // Update the local state
      setTrips(prevTrips => [...prevTrips, processedTrip]);
      
      // Also update the vehicles list if we modified a vehicle status
      if (data.vehicle_id) {
        const { data: updatedVehicle } = await supabase
          .from('vehicles')
          .select('*')
          .eq('id', data.vehicle_id)
          .single();
          
        if (updatedVehicle) {
          setVehicles(prevVehicles => 
            prevVehicles.map(vehicle => 
              vehicle.id === updatedVehicle.id ? updatedVehicle : vehicle
            )
          );
        }
      }
      
      return { data: processedTrip, error: null };
      
    } catch (error) {
      console.error('Error adding trip:', error);
      return { data: null, error };
    }
  };

  const updateTrip = async (id, updateData) => {
    if (!id) {
      console.error('Cannot update trip: No ID provided');
      return { data: null, error: new Error('No trip ID provided') };
    }

    try {
      // First, get the current trip data to check current statuses
      const { data: currentTrip, error: fetchError } = await supabase
        .from('trips')
        .select('*')
        .eq('id', id)
        .single();
        
      if (fetchError) throw fetchError;
      
      // Store the current trip data for reference
      const currentTripData = currentTrip;
      
      // Get the current vehicle status if there's a vehicle
      let currentVehicleStatus = null;
      if (currentTripData.vehicle_id) {
        const { data: vehicle } = await supabase
          .from('vehicles')
          .select('status')
          .eq('id', currentTripData.vehicle_id)
          .single();
          
        currentVehicleStatus = vehicle?.status;
      }
      
      // Create a clean update object without any undefined values
      const cleanUpdateData = { ...updateData };
      Object.keys(cleanUpdateData).forEach(key => {
        if (cleanUpdateData[key] === undefined) {
          delete cleanUpdateData[key];
        }
      });
      
      // Update the trip in the database
      const { data: updatedTrip, error } = await supabase
        .from('trips')
        .update(cleanUpdateData)
        .eq('id', id)
        .select()
        .single();
        
      if (error) throw error;
      
      // Helper function to update driver status
      const updateDriverStatus = async (driverId, tripStatus) => {
        if (!driverId) return null;
        
        // Normalize the trip status first
        const normalizedTripStatus = normalizeStatus(tripStatus, 'trip');
        
        // Map trip status to driver status using our utility function
        const newDriverStatus = mapTripToDriverStatus(normalizedTripStatus);
        
        if (!newDriverStatus) {
          console.warn(`No driver status mapping found for trip status: ${tripStatus} (normalized: ${normalizedTripStatus})`);
          return null;
        }
        
        // Update driver status in database
        const { data: updatedDriver, error } = await supabase
          .from('drivers')
          .update({ status: newDriverStatus })
          .eq('id', driverId)
          .select()
          .single();
          
        if (error) {
          console.error('Error updating driver status:', error);
          return null;
        }
        
        // Update local drivers state
        if (updatedDriver) {
          setDrivers(prevDrivers => 
            prevDrivers.map(driver => 
              driver.id === updatedDriver.id ? updatedDriver : driver
            )
          );
        }
        
        return updatedDriver;
      };
      
      // If the trip status is being updated
      if (updateData.status) {

        
        // Update vehicle status if there's a vehicle
        if (currentTripData.vehicle_id) {
          try {

            
            // Normalize the trip status
            const normalizedTripStatus = normalizeStatus(updateData.status, 'trip');

            
            // Map trip status to vehicle status
            let newStatus = mapTripToVehicleStatus(normalizedTripStatus);

            
            // If the current status is maintenance, keep it that way
            if (currentVehicleStatus === VEHICLE_STATUS.MAINTENANCE) {

              newStatus = VEHICLE_STATUS.MAINTENANCE;
            }
            
            // If trip is completed or canceled, reset the vehicle status to 'Disponível'
            const finalStatus = ['Concluída', 'Cancelada'].includes(updateData.status) 
              ? 'Disponível' 
              : newStatus;
              

            
            // Always update the vehicle status, regardless of current status
            if (finalStatus) {

              
              // First update the database
              const { data: updatedVehicle, error: vehicleError } = await supabase
                .from('vehicles')
                .update({ 
                  status: finalStatus
                })
                .eq('id', currentTripData.vehicle_id)
                .select()
                .single();
              
              if (vehicleError) {
                console.error('[updateTrip] Database error updating vehicle status:', vehicleError);
                throw new Error(`Failed to update vehicle status: ${vehicleError.message}`);
              }
              
              if (updatedVehicle) {

                
                // Then update local state
                setVehicles(prevVehicles => {
                  const updated = prevVehicles.map(vehicle => 
                    vehicle.id === currentTripData.vehicle_id 
                      ? { ...vehicle, status: finalStatus }
                      : vehicle
                  );

                  return updated;
                });
                
                // Force a re-fetch of all data to ensure consistency
                await fetchData();
              }
            } else {
              console.warn('[updateTrip] No valid status to update vehicle to');
            }
          } catch (error) {
            console.error('[updateTrip] Error in vehicle status update process:', error);
            // Don't rethrow the error to allow the trip update to complete
          }
        } else {

        }
        
        // Update driver status if there's a driver
        if (currentTripData.driver_id) {
          try {
            await updateDriverStatus(currentTripData.driver_id, updateData.status);
          } catch (error) {
            console.error('Error updating driver status:', error);
            // Continue with the trip update even if driver status update fails
          }
        }
      }

      // Process the updated trip data to match the expected format
      const processedTrip = {
        ...updatedTrip,
        vehicles: null,
        drivers: null,
        // Keep the original IDs for backward compatibility
        vehicle_id: currentTripData.vehicle_id,
        driver_id: currentTripData.driver_id
      };
      
      // Update the local state
      setTrips(prevTrips => 
        prevTrips.map(trip => 
          trip.id === id ? { ...trip, ...cleanUpdateData } : trip
        )
      );
      
      return { data: processedTrip, error: null };
      
    } catch (error) {
      console.error('Error updating trip:', error);
      return { data: null, error };
    }
  };
  const deleteTrip = async (id) => {
    try {
      // First, get the trip data to check if it has a vehicle
      const { data: trip } = await supabase
        .from('trips')
        .select('*')
        .eq('id', id)
        .single();

      // Delete the trip
      const { error } = await supabase.from('trips').delete().eq('id', id);
      
      if (error) {
        console.error('Error deleting trip:', error);
        return { error };
      }

      // If the trip had a vehicle, reset its status
      if (trip?.vehicle_id) {
        try {
          // Reset the vehicle status to 'Disponível' (Available)
          await supabase
            .from('vehicles')
            .update({ status: 'Disponível' })
            .eq('id', trip.vehicle_id);

          // Update local state
          setVehicles(prevVehicles => 
            prevVehicles.map(vehicle => 
              vehicle.id === trip.vehicle_id 
                ? { ...vehicle, status: 'Disponível' } 
                : vehicle
            )
          );
        } catch (vehicleError) {
          console.error('Error resetting vehicle status:', vehicleError);
          // Continue even if there's an error updating the vehicle status
        }
      }

      // Refresh the data
      await fetchData();
      return { error: null };
    } catch (error) {
      console.error('Exception in deleteTrip:', error);
      return { error };
    }
  };

  // Maintenance Records
  const addMaintenanceRecord = async (rec) => {
    const { data, error } = await supabase.from('maintenance_records').insert(rec).select();
    if (!error && data) await fetchData();
    return { data, error };
  };
  const updateMaintenanceRecord = async (id, updateData) => {
    const { data, error } = await supabase.from('maintenance_records').update(updateData).eq('id', id).select();
    if (!error && data) await fetchData();
    return { data, error };
  };
  const deleteMaintenanceRecord = async (id) => {
    const { error } = await supabase.from('maintenance_records').delete().eq('id', id);
    if (!error) await fetchData();
    return { error };
  };

  return (
    <DataContext.Provider value={{
      documents, vehicles, drivers, trips, maintenanceRecords, loading,
      addDocument, updateDocument, deleteDocument,
      addVehicle, updateVehicle, deleteVehicle,
      addDriver, updateDriver, deleteDriver,
      addTrip, updateTrip, deleteTrip,
      addMaintenanceRecord, updateMaintenanceRecord, deleteMaintenanceRecord
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export default DataProvider;
