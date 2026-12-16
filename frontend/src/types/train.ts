export interface Station {
  id: string;
  code: string;
  name: string;
}

export interface TrainResult {
  code: string;
  name: string;
  departureTime: string;
  arrivalTime: string;
  departureDateOffset: number | null;
  arrivalDateOffset: number | null;
}

export interface ScheduleStop {
  code: string;
  name: string;
  arrivalTime: string | null;
  departureTime: string | null;
  sequence: number;
  arrivalDateOffset: number | null;
  departureDateOffset: number | null;
}

export interface SearchFormValues {
  from: string;
  to: string;
  date: string;
  class: string;
}
