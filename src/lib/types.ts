export type KeyRequestStatus =
  | "requested"
  | "in_transit"
  | "checked_out"
  | "returned"
  | "cancelled";

export interface KeyRequest {
  id: number;
  vehicle_label: string;
  mechanic_name: string;
  status: KeyRequestStatus;
  requested_at: string;
  delivering_at: string | null;
  delivered_at: string | null;
  returned_at: string | null;
  cancelled_at: string | null;
}

export interface CreateRequestBody {
  vehicle_label: string;
  mechanic_name: string;
}

export interface UpdateRequestBody {
  status: KeyRequestStatus;
}
