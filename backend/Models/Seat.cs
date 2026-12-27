namespace RailRush.Api.Models;

public class Seat
{
    public Guid Id { get; set; }
    public int SeatNumber { get; set; }
    public string BerthType { get; set; } = string.Empty;
    public Guid CoachId { get; set; }

    public Coach Coach { get; set; } = null!;
}
