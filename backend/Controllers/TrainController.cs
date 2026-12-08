using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.ObjectPool;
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

        return Ok(new { fromStation, toStation });

    }
}
