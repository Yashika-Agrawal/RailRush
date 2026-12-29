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
    public async Task<IActionResult> CreateBooking([FromBody] BookingRequestDto bookingRequest)
    {
        //check if passengers are present
        if (bookingRequest.Passengers.Count == 0 || bookingRequest.Passengers.Count > 6)
        {
            return BadRequest("Passengers count should be between 1 and 6.");
        }
        //check if train is present
        if (string.IsNullOrEmpty(bookingRequest.TrainCode.Trim()) || string.IsNullOrEmpty(bookingRequest.From.Trim()) || string.IsNullOrEmpty(bookingRequest.To.Trim()))
        {
            return BadRequest("Train code,From and To are required.");
        }
        //find all available seats
        var train = _db.Trains.FirstOrDefault(t => t.Code == bookingRequest.TrainCode);
        if (train == null)
        {
            return BadRequest("train is not available.");
        }
        var coaches = _db.Coaches.Where(c => c.Class == bookingRequest.TravelClass && c.TrainId == train.Id).ToList();
        var totalSeats = new List<Seat>();
        foreach (var coach in coaches)
        {
            var coachSeats = _db.Seats.Where(s => s.CoachId == coach.Id).ToList();
            totalSeats.AddRange(coachSeats);
        }
        //find available seats from total seats
        var bookedSeatIds = _db.PassengerBookings
            .Where(pb => pb.Booking.TrainId == train.Id
                && pb.Booking.JourneyDate == bookingRequest.JourneyDate
                && pb.Booking.Status != BookingStatus.Cancelled)
            .Select(pb => pb.SeatId)
            .ToList();

        var availableSeats = totalSeats.Where(s => !bookedSeatIds.Contains(s.Id)).ToList();
        if (availableSeats.Count < bookingRequest.Passengers.Count)
        {
            return BadRequest("Not enough seats left!");
        }
        var fromStation = _db.Stations.FirstOrDefault(st => st.Code.ToLower() == bookingRequest.From.Trim().ToLower());
        var toStation = _db.Stations.FirstOrDefault(st => st.Code.ToLower() == bookingRequest.To.Trim().ToLower());
        if (fromStation == null || toStation == null)
        {
            return BadRequest("station does not exist");
        }
        //creating the booking object
        var booking = new Booking
        {
            Id = Guid.NewGuid(),
            Pnr = $"RR{Random.Shared.Next(100000, 999999)}",
            TrainId = train.Id,
            JourneyDate = bookingRequest.JourneyDate,
            SourceStationId = fromStation.Id,
            DestinationStationId = toStation.Id,
            Status = BookingStatus.Confirmed
        };
        _db.Bookings.Add(booking);
        var passengerResponses = new List<PassengerBookingResponseDto>();
        foreach (var passenger in bookingRequest.Passengers)
        {
            var newPassenger = new Passenger
            {
                Id = Guid.NewGuid(),
                Name = passenger.Name,
                Age = passenger.Age,
                Gender = passenger.Gender,
            };
            _db.Passengers.Add(newPassenger);
            int index = Random.Shared.Next(availableSeats.Count);
            var seat = availableSeats[index];
            availableSeats.RemoveAt(index);
            var newPassengerBooking = new PassengerBooking
            {
                Id = Guid.NewGuid(),
                PassengerId = newPassenger.Id,
                BookingId = booking.Id,
                SeatId = seat.Id,
            };
            var coachNumber = coaches.First(c => c.Id == seat.CoachId).CoachNumber;
            var passengerDetails = new PassengerBookingResponseDto
            {
                Name = newPassenger.Name,
                Age = newPassenger.Age,
                Gender = newPassenger.Gender,
                CoachNumber = coachNumber,
                SeatNumber = seat.SeatNumber.ToString(),
            };
            passengerResponses.Add(passengerDetails);
            _db.PassengerBookings.Add(newPassengerBooking);
        }

        await _db.SaveChangesAsync();
        var bookedTicket = new BookingResponseDto
        {
            Pnr = booking.Pnr,
            TrainName = train.Name,
            TrainCode = train.Code,
            JourneyDate = booking.JourneyDate,
            SourceStationName = fromStation.Name,
            DestinationStationName = toStation.Name,
            TravelClass = bookingRequest.TravelClass,
            Status = booking.Status.ToString(),
            Passengers = passengerResponses
        };
        return Ok(bookedTicket);
    }
}
