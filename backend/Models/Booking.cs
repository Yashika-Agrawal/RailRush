namespace RailRush.Api.Models;

public enum BookingStatus
{
    Pending,
    Confirmed,
    Cancelled
}

public class Booking
{
    public Guid Id { get; set; }
    public string Pnr { get; set; } = string.Empty;
    public Guid TrainId { get; set; }
    public DateOnly JourneyDate { get; set; }
    public Guid SourceStationId { get; set; }
    public Guid DestinationStationId { get; set; }
    public BookingStatus Status { get; set; } = BookingStatus.Pending;

    public Train Train { get; set; } = null!;
    public Station SourceStation { get; set; } = null!;
    public Station DestinationStation { get; set; } = null!;
}
