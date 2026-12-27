trains [icon: train, color: blue] {
  id string pk
  name string
  code string unique
}

stations [color: blue] {
  id string pk
  name string
  code string unique
}

trainstops  {
  id string pk
  train_id string fk 
  station_id string fk
  sequence int 
  arrival_time time
  departure_time time
  arrival_date_offset int
  departure_date_offset int
  unique(train_id, sequence)
}
train_running_days{
  id string pk
  train_id string fk
  day_of_week int 
}
coaches{
  id string pk
  class string
  train_id string fk
  unique(train_id, coach_number)
}
seats{
  id string pk
  seat_number integer
  berth_type string
  coach_id string fk
  unique(coach_id, seat_number)
}
passengers{
  id string pk
  name string
  age integer
  gender string
}
bookings{
  id string pk
  pnr string unique
  train_id string fk
  journey_date date 
  source_station_id string fk
  destination_station_id string fk
  status enum{cancelled, confirmed, pending}
}
passengers_bookings{
  id string pk
  passenger_id string fk
  booking_id string fk
  seat_id string fk
}
trains.id < trainstops.train_id
stations.id < trainstops.station_id
trains.id < train_running_days.train_id
trains.id < coaches.train_id
coaches.id < seats.coach_id
passengers.id < passengers_bookings.passenger_id
bookings.id < passengers_bookings.booking_id
seats.id < passengers_bookings.seat_id



