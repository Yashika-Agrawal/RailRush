export interface PassengerRequest {
  name: string;
  age: number;
  gender: string;
}

export interface BookingRequest {
  trainCode: string;
  from: string;
  to: string;
  journeyDate: string;
  travelClass: string;
  passengers: PassengerRequest[];
}

export interface PassengerBookingResponse {
  name: string;
  age: number;
  gender: string;
  coachNumber: string;
  seatNumber: string;
}

export interface BookingResponse {
  pnr: string;
  trainName: string;
  trainCode: string;
  journeyDate: string;
  sourceStationName: string;
  destinationStationName: string;
  travelClass: string;
  status: string;
  passengers: PassengerBookingResponse[];
}


export interface PassengerBookingResponse {
  name: string;
  age: number;
  gender: string;
  coachNumber: string;
  seatNumber: string;
}