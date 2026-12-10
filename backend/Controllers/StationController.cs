using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RailRush.Api.Data;
namespace RailRush.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StationController : ControllerBase
{

    private readonly AppDbContext _db;
    public StationController(AppDbContext db)
    {
        _db = db;
    }
    [HttpGet]
    public IActionResult GetStations([FromQuery] string? stationName)
    {
        if (string.IsNullOrWhiteSpace(stationName))
        {
            return Ok(_db.Stations.ToList());
        }
        var stations = _db.Stations.Where(s => s.Code.ToLower() == stationName.ToLower()).ToList();
        return Ok(stations);
    }
}
