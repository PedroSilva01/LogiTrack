import React, { useMemo, useState, useEffect } from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useDroppable } from '@dnd-kit/core';
import TripCard from './TripCard';
import { useData } from '@/contexts/DataContext';
import { 
  TRIP_STATUS, 
  VEHICLE_STATUS, 
  DRIVER_STATUS, 
  normalizeStatus 
} from '@/utils/statusUtils';

// Define the Kanban columns based on our standard statuses
const KANBAN_COLUMNS = [
  TRIP_STATUS.SCHEDULED,
  TRIP_STATUS.IN_TRANSIT,
  TRIP_STATUS.UNLOADING,
  TRIP_STATUS.COMPLETED,
  TRIP_STATUS.CANCELLED,
  TRIP_STATUS.MAINTENANCE
];

const DraggableTripCard = ({ trip, onUpdateStatus }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: trip.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 'auto',
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TripCard trip={trip} onUpdateStatus={onUpdateStatus} />
    </div>
  );
};

const KanbanColumn = ({ title, columnId, trips, onUpdateStatus }) => {
  const { setNodeRef } = useDroppable({
    id: columnId,
  });

  const tripIds = useMemo(() => trips.map(t => t.id), [trips]);

  return (
    <div ref={setNodeRef} className="bg-muted/50 rounded-lg flex flex-col h-full w-[320px] flex-shrink-0">
      <h3 className="font-semibold justify-center flex items-center px-4 py-3 text-md sticky top-0 bg-muted/50 z-10 flex-shrink-0 border-b">{title} ({trips.length})</h3>
      <div className="space-y-2 px-4 py-2 flex-grow overflow-y-auto">
        <SortableContext items={tripIds} strategy={verticalListSortingStrategy}>
          {trips.length > 0 ? (
            trips.map(trip => (
              <DraggableTripCard key={trip.id} trip={trip} onUpdateStatus={onUpdateStatus} />
            ))
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-muted-foreground">
              Nenhuma viagem
            </div>
          )}
        </SortableContext>
      </div>
    </div>
  );
};

const KanbanBoard = ({ trips: propTrips }) => {
  const { updateTrip } = useData();
  const [updatingTrip, setUpdatingTrip] = useState(null);
  const [trips, setTrips] = useState(propTrips || []);
  const [tripsKey, setTripsKey] = useState(0);
  
  // Update local trips when propTrips changes
  useEffect(() => {
    setTrips(propTrips || []);
  }, [propTrips, tripsKey]);

  const handleUpdateStatus = async (tripId, newStatus) => {
    if (!tripId || !newStatus) {
      console.error('Missing tripId or newStatus:', { tripId, newStatus });
      return;
    }
    
    try {
      setUpdatingTrip(tripId);

      
      // Normalize the status to ensure consistency
      const normalizedStatus = normalizeStatus(newStatus, 'trip');
      
      // Update the trip status in the database
      const { data: updatedTrip, error } = await updateTrip(tripId, { 
        status: normalizedStatus
      });
      
      if (error) {
        console.error('Error updating trip status:', error);
        throw error;
      }
      
      // Update local state if the update was successful
      if (updatedTrip) {
        setTrips(prevTrips => 
          prevTrips.map(trip => 
            trip.id === tripId 
              ? { 
                  ...trip, 
                  ...updatedTrip,
                  status: normalizedStatus
                } 
              : trip
          )
        );
        // Force a re-render
        setTripsKey(prev => prev + 1);
        return updatedTrip;
      }
    } catch (error) {
      console.error('Unexpected error in handleUpdateStatus:', error);
    } finally {
      setUpdatingTrip(null);
    }
  };
  const tripsByStatus = useMemo(() => {
    const grouped = KANBAN_COLUMNS.reduce((acc, status) => {
      acc[status] = [];
      return acc;
    }, {});

    if (trips) {

      
      for (const trip of trips) {
        try {
          // Normalize the status using our utility function
          const normalizedStatus = normalizeStatus(trip.status, 'trip');
          
          // Log the normalization for debugging

          
          // Add the trip to the appropriate group if it's a valid column
          if (grouped[normalizedStatus]) {
            grouped[normalizedStatus].push({
              ...trip,
              status: normalizedStatus // Ensure the trip has the normalized status
            });
          } else {
            // If the normalized status isn't a valid column, log a warning and add to the first column
            console.warn(`No column found for status: "${normalizedStatus}"`);
            if (KANBAN_COLUMNS.length > 0) {
              grouped[KANBAN_COLUMNS[0]].push({
                ...trip,
                status: KANBAN_COLUMNS[0]
              });
            }
          }
        } catch (error) {
          console.error(`Error processing trip ${trip?.id}:`, error);
          // Add to first column as fallback
          if (KANBAN_COLUMNS.length > 0) {
            grouped[KANBAN_COLUMNS[0]].push({
              ...trip,
              status: KANBAN_COLUMNS[0]
            });
          }
        }
      }
    }
    

    return grouped;
  }, [trips]);

  const columns = useMemo(() => {
    return KANBAN_COLUMNS.map(status => ({
      status,
      title: status.replace(/_/g, ' '),
      trips: tripsByStatus[status] || [],
    }));
  }, [tripsByStatus]);

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    // Find the containers
    const activeContainer = findContainer(activeId);
    const overContainer = findContainer(overId);

    if (!activeContainer || !overContainer || activeContainer === overContainer) {
      return;
    }

    const newStatus = overContainer;

    
    try {
      // Update the trip status
      await handleUpdateStatus(activeId, newStatus);
      
      // Update local state immediately for better UX
      setTrips(prevTrips => 
        prevTrips.map(trip => 
          trip.id === activeId 
            ? { ...trip, status: newStatus, updated_at: new Date().toISOString() } 
            : trip
        )
      );
      
      // Force a re-render of the Kanban board to reflect the changes
      setTripsKey(prev => prev + 1);
    } catch (error) {
      console.error('Error handling drag end:', error);
      // Revert the UI if the update fails
      setTripsKey(prev => prev + 1);
    }
  };

  const findContainer = (id) => {
    // If the ID is one of our column statuses, return it
    if (KANBAN_COLUMNS.includes(id)) {
      return id;
    }
    
    // Otherwise, find the trip and normalize its status
    const trip = trips.find((t) => t.id === id);
    if (!trip) return KANBAN_COLUMNS[0]; // Default to first column if trip not found
    
    // Normalize the status and ensure it's a valid column
    const normalizedStatus = normalizeStatus(trip.status, 'trip');
    return KANBAN_COLUMNS.includes(normalizedStatus) ? normalizedStatus : KANBAN_COLUMNS[0];
  };

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <div className="flex gap-4 h-full p-2">
        {columns.map(col => (
          <KanbanColumn 
            key={col.status} 
            columnId={col.status}
            title={col.title} 
            trips={col.trips} 
            onUpdateStatus={handleUpdateStatus} 
          />
        ))}
      </div>
    </DndContext>
  );
};

export default KanbanBoard;
