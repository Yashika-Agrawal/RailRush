using Microsoft.AspNetCore.Mvc;
using RailRush.Api.Data;
using RailRush.Api.Dtos;
using RailRush.Api.Models;

namespace RailRush.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BookingController : ControllerBase
{
    private readonly AppDbContext _db;

    public BookingController(AppDbContext db)
    {
        _db = db;
    }

    [HttpPost]
    public async Task<IActionResult> CreateBooking([FromBody] BookingRequestDto request)
    {
        // 1. Validate request inputs
        if (request.Passengers.Count == 0 || request.Passengers.Count > 6)
        {
            return BadRequest("Passengers count should be between 1 and 6.");
        }

        if (string.IsNullOrWhiteSpace(request.TrainCode)
            || string.IsNullOrWhiteSpace(request.From)
            || string.IsNullOrWhiteSpace(request.To))
        {
            return BadRequest("Train code, From, and To are required.");
        }

        // 2. Look up train and stations first (fail fast before querying seats)
        var train = _db.Trains.FirstOrDefault(t => t.Code == request.TrainCode.Trim());
        if (train == null)
        {
            return BadRequest("Train is not available.");
        }

        var sourceStation = _db.Stations.FirstOrDefault(
            st => st.Code.ToLower() == request.From.Trim().ToLower());
        var destinationStation = _db.Stations.FirstOrDefault(
            st => st.Code.ToLower() == request.To.Trim().ToLower());

        if (sourceStation == null || destinationStation == null)
        {
            return BadRequest("Station does not exist.");
        }
        //find non overlap stations
        var stops = _db.TrainStops.Where(ts => ts.TrainId == train.Id).ToList();
        Dictionary<Guid, int> stationLookup = new();
        foreach (var stop in stops)
        {
            stationLookup[stop.StationId] = stop.Sequence;
        }
        if (!stationLookup.ContainsKey(sourceStation.Id) || !stationLookup.ContainsKey(destinationStation.Id))
        {
            return BadRequest("Station is not on this train's route.");
        }

        var reqStart = stationLookup[sourceStation.Id];
        var reqEnd = stationLookup[destinationStation.Id];
        if (reqStart >= reqEnd)
        {
            return BadRequest("Incorrect station requested.");
        }
        //Find available seats for the requested train, class, and date
        var coaches = _db.Coaches
            .Where(c => c.Class == request.TravelClass && c.TrainId == train.Id)
            .ToList();

        var allSeats = new List<Seat>();
        foreach (var coach in coaches)
        {
            var coachSeats = _db.Seats.Where(s => s.CoachId == coach.Id).ToList();
            allSeats.AddRange(coachSeats);
        }

        var existingBookings = _db.PassengerBookings
            .Where(pb => pb.Booking.TrainId == train.Id
                && pb.Booking.JourneyDate == request.JourneyDate
                && pb.Booking.Status != BookingStatus.Cancelled)
            .Select(pb => new
            {
                pb.SeatId,
                pb.Booking.SourceStationId,
                pb.Booking.DestinationStationId
            })
            .ToList();

        var bookedSeatIds = existingBookings
            .Where(eb =>
            {
                var existingStart = stationLookup[eb.SourceStationId];
                var existingEnd = stationLookup[eb.DestinationStationId];
                return existingStart < reqEnd && reqStart < existingEnd;
            })
            .Select(eb => eb.SeatId)
            .ToHashSet();

        var availableSeats = allSeats.Where(s => !bookedSeatIds.Contains(s.Id)).ToList();
        if (availableSeats.Count < request.Passengers.Count)
        {
            return BadRequest("Not enough seats left!");
        }

        // 4. Create booking, passengers, and seat assignments
        var booking = new Booking
        {
            Id = Guid.NewGuid(),
            Pnr = $"RR{Random.Shared.Next(100000, 999999)}",
            TrainId = train.Id,
            JourneyDate = request.JourneyDate,
            SourceStationId = sourceStation.Id,
            DestinationStationId = destinationStation.Id,
            Status = BookingStatus.Confirmed
        };
        _db.Bookings.Add(booking);

        var passengerResponses = new List<PassengerBookingResponseDto>();

        foreach (var passengerInput in request.Passengers)
        {
            var passenger = new Passenger
            {
                Id = Guid.NewGuid(),
                Name = passengerInput.Name,
                Age = passengerInput.Age,
                Gender = passengerInput.Gender,
            };
            _db.Passengers.Add(passenger);

            var randomIndex = Random.Shared.Next(availableSeats.Count);
            var assignedSeat = availableSeats[randomIndex];
            availableSeats.RemoveAt(randomIndex);

            var passengerBooking = new PassengerBooking
            {
                Id = Guid.NewGuid(),
                PassengerId = passenger.Id,
                BookingId = booking.Id,
                SeatId = assignedSeat.Id,
            };
            _db.PassengerBookings.Add(passengerBooking);

            var coachNumber = coaches.First(c => c.Id == assignedSeat.CoachId).CoachNumber;
            passengerResponses.Add(new PassengerBookingResponseDto
            {
                Name = passenger.Name,
                Age = passenger.Age,
                Gender = passenger.Gender,
                CoachNumber = coachNumber,
                SeatNumber = assignedSeat.SeatNumber.ToString(),
            });
        }

        // 5. Save everything in one database call
        await _db.SaveChangesAsync();

        // 6. Build and return the ticket response
        var response = new BookingResponseDto
        {
            Pnr = booking.Pnr,
            TrainName = train.Name,
            TrainCode = train.Code,
            JourneyDate = booking.JourneyDate,
            SourceStationName = sourceStation.Name,
            DestinationStationName = destinationStation.Name,
            TravelClass = request.TravelClass,
            Status = booking.Status.ToString(),
            Passengers = passengerResponses
        };

        return Ok(response);
    }
}
