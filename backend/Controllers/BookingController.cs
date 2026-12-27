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
    public IActionResult CreateBooking([FromBody] CreateBookingRequest bookingRequest)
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
        var seats = new List<Seat>();
        foreach (var coach in coaches)
        {
            var coachSeats = _db.Seats.Where(s => s.CoachId == coach.Id).ToList();
            seats.AddRange(coachSeats);
        }
        return Ok(seats);
    }
}
