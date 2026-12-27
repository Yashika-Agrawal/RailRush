namespace RailRush.Api.Models;

public class PassengerBooking
{
    public Guid Id { get; set; }
    public Guid PassengerId { get; set; }
    public Guid BookingId { get; set; }
    public Guid SeatId { get; set; }

    public Passenger Passenger { get; set; } = null!;
    public Booking Booking { get; set; } = null!;
    public Seat Seat { get; set; } = null!;
}
