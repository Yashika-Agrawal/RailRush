using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.ObjectPool;
using RailRush.Api.Data;
using RailRush.Api.Models;

namespace RailRush.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TrainController : ControllerBase
{
    private readonly AppDbContext _db;
    public TrainController(AppDbContext db)
    {
        _db = db;
    }
    [HttpGet("search")]
    public IActionResult Search([FromQuery] string from, [FromQuery] string to, [FromQuery] DateOnly date)
    {
        if (string.IsNullOrEmpty(from) || string.IsNullOrEmpty(to))
        {
            return BadRequest("Bad Request");
        }
        //find source and destination stations in db
        var fromStation = _db.Stations.FirstOrDefault(s => s.Code.ToLower() == from.ToLower());
        var toStation = _db.Stations.FirstOrDefault(s => s.Code.ToLower() == to.ToLower());

        if (fromStation == null || toStation == null)
        {
            return BadRequest("station does not exist");
        }
        if (fromStation.Code == toStation.Code)
        {
            return BadRequest("destination and origin is same");
        }
        //find if train stops at these stations
        // we need to find one train whcih have both from and to stations
        var trains = (from t1 in _db.TrainStops
                      join t2 in _db.TrainStops
                      on t1.TrainId equals t2.TrainId
                      where t1.StationId == fromStation.Id && t2.StationId == toStation.Id
                      && t1.Sequence < t2.Sequence
                      select new { t1.TrainId, t1.DepartureTime, t1.DepartureDateOffset, t2.ArrivalTime, t2.ArrivalDateOffset }).ToList();
        return Ok(trains);

    }
}
