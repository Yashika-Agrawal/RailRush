namespace RailRush.Api.Dtos;

public class PassengerBookingResponseDto
{
    public string Name { get; set; } = string.Empty;
    public int Age { get; set; }
    public string Gender { get; set; } = string.Empty;
    public string CoachNumber { get; set; } = string.Empty;
    public string SeatNumber { get; set; } = string.Empty;
}
