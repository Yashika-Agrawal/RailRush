namespace RailRush.Api.Models;

public class Coach
{
    public Guid Id { get; set; }
    public string CoachNumber { get; set; } = string.Empty;
    public string Class { get; set; } = string.Empty;
    public Guid TrainId { get; set; }

    public Train Train { get; set; } = null!;
}
