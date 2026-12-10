using Microsoft.AspNetCore.Mvc;
using RailRush.Api.Data;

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
        if (string.IsNullOrWhiteSpace(from) || string.IsNullOrWhiteSpace(to))
        {
            return BadRequest("Bad Request");
        }

        var normalizedFrom = from.Trim().ToLower();
        var normalizedTo = to.Trim().ToLower();

        var fromStation = _db.Stations.FirstOrDefault(s => s.Code.ToLower() == normalizedFrom);
        var toStation = _db.Stations.FirstOrDefault(s => s.Code.ToLower() == normalizedTo);

        if (fromStation == null || toStation == null)
        {
            return BadRequest("station does not exist");
        }

        if (fromStation.Id == toStation.Id)
        {
            return BadRequest("destination and origin is same");
        }

        var routeMatches = (from fromStop in _db.TrainStops
                            join toStop in _db.TrainStops on fromStop.TrainId equals toStop.TrainId
                            where fromStop.StationId == fromStation.Id
                               && toStop.StationId == toStation.Id
                               && fromStop.Sequence < toStop.Sequence
                            select new
                            {
                                fromStop.TrainId,
                                fromStop.DepartureTime,
                                fromStop.DepartureDateOffset,
                                toStop.ArrivalTime,
                                toStop.ArrivalDateOffset
                            }).ToList();

        // Check if each train runs on its origin start day (accounting for DepartureDateOffset)
        var matchedTrainIds = routeMatches.Select(r => r.TrainId).ToList();
        var runningDays = _db.TrainRunningDays
            .Where(d => matchedTrainIds.Contains(d.TrainId))
            .ToList();

        var operatingRoutes = routeMatches.Where(route =>
        {
            var originDay = (int)date.AddDays(-(route.DepartureDateOffset ?? 0)).DayOfWeek;
            return runningDays.Any(d => d.TrainId == route.TrainId && d.Day == originDay);
        }).ToList();

        var availableTrains = (from route in operatingRoutes
                               join train in _db.Trains on route.TrainId equals train.Id
                               select new
                               {
                                   train.Code,
                                   train.Name,
                                   route.DepartureTime,
                                   route.ArrivalTime,
                                   route.DepartureDateOffset,
                                   route.ArrivalDateOffset
                               }).ToList();

        return Ok(availableTrains);
    }
    [HttpGet("{code}/schedule")]
    public IActionResult GetSchedule([FromRoute] string code)
    {
        if (string.IsNullOrEmpty(code))
        {
            return BadRequest("code is invalid");
        }
        var train = _db.Trains.FirstOrDefault(t => t.Code == code);
        if (train is null)
        {
            return BadRequest("train does not exist");
        }
        var stopsList = _db.TrainStops.Where(t => t.TrainId == train.Id).ToList();
        var stationList = (from stop in stopsList
                           join station in _db.Stations
                           on stop.StationId equals station.Id
                           orderby stop.Sequence
                           select new
                           {
                               station.Code,
                               station.Name,
                               stop.ArrivalTime,
                               stop.DepartureTime,
                               stop.Sequence,
                               stop.ArrivalDateOffset,
                               stop.DepartureDateOffset
                           }).ToList();
        return Ok(stationList);
    }
}
