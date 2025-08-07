export interface Driver {
  id: string;
  name: string;
}

export interface Vehicle {
  id: string;
  name: string;
  plate: string;
}

export interface Document {
  id: string;
  type: string;
  vehicle_id: string | null;
  driver_id: string | null;
  expiry_date: string | null;
  file_url: string;
  user_id: string;
}
