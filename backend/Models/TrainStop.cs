namespace RailRush.Api.Models;

public class TrainStop
{
    public Guid Id { get; set; }
    public Guid TrainId { get; set; }
    public Guid StationId { get; set; }
    public int Sequence { get; set; }
    public TimeOnly? ArrivalTime { get; set; }
    public TimeOnly? DepartureTime { get; set; }
    public int? ArrivalDateOffset { get; set; }
    public int? DepartureDateOffset { get; set; }

    //Navigation Properties
    public Train Train { get; set; } = null!;
    public Station Station { get; set; } = null!;
}
