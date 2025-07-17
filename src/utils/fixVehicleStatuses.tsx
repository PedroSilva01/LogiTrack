import { type ReactNode } from 'react';
// Utility script to fix vehicle statuses in the database
import { supabase } from '@/lib/customSupabaseClient';
async function fixVehicleStatuses() {
  // Find all vehicles that are marked as 'Descarregando' but shouldn't be
  const { data: vehicles, error } = await supabase
    .from('vehicles')
    .select('*')
    .eq('status', 'Descarregando');

  if (error) {
    console.error('Error fetching vehicles:', error);
    return;
  }


  
  for (const vehicle of vehicles) {

    
    const { error: updateError } = await supabase
      .from('vehicles')
      .update({ status: 'Disponível' })
      .eq('id', vehicle.id);
      
    if (updateError) {
      console.error(`Error updating vehicle ${vehicle.id}:`, updateError);
    } else {

    }
  }
  

}

// Run the function
fixVehicleStatuses();
