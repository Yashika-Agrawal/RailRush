namespace RailRush.Api.Dtos;

public class BookingResponseDto
{
    public string Pnr { get; set; } = string.Empty;
    public string TrainName { get; set; } = string.Empty;
    public string TrainCode { get; set; } = string.Empty;
    public DateOnly JourneyDate { get; set; }
    public string SourceStationName { get; set; } = string.Empty;
    public string DestinationStationName { get; set; } = string.Empty;
    public string TravelClass { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public List<PassengerBookingResponseDto> Passengers { get; set; } = new();
}
