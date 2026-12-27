namespace RailRush.Api.Dtos;

public class CreateBookingRequest
{
    public string TrainCode { get; set; } = string.Empty;
    public string From { get; set; } = string.Empty;
    public string To { get; set; } = string.Empty;
    public DateOnly JourneyDate { get; set; }
    public string TravelClass { get; set; } = string.Empty;
    public List<PassengerRequestDto> Passengers { get; set; } = new();
}
