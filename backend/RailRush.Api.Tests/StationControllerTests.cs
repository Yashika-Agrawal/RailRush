using Microsoft.AspNetCore.Mvc;
using RailRush.Api.Controllers;
using RailRush.Api.Models;

namespace RailRush.Api.Tests;

public class StationControllerTests
{
    [Fact]
    public void GetStations_ReturnsAllStations_WhenQueryIsEmpty()
    {
        using var db = TestDbFactory.Create();
        db.Stations.AddRange(
            new Station { Id = Guid.NewGuid(), Code = "MMCT", Name = "Mumbai Central" },
            new Station { Id = Guid.NewGuid(), Code = "NDLS", Name = "New Delhi" }
        );
        db.SaveChanges();

        var controller = new StationController(db);
        var result = Assert.IsType<OkObjectResult>(controller.GetStations(null));
        var stations = Assert.IsAssignableFrom<List<Station>>(result.Value);

        Assert.Equal(2, stations.Count);
    }

    [Fact]
    public void GetStations_FiltersByCodeCaseInsensitively()
    {
        using var db = TestDbFactory.Create();
        db.Stations.AddRange(
            new Station { Id = Guid.NewGuid(), Code = "MMCT", Name = "Mumbai Central" },
            new Station { Id = Guid.NewGuid(), Code = "NDLS", Name = "New Delhi" }
        );
        db.SaveChanges();

        var controller = new StationController(db);
        var result = Assert.IsType<OkObjectResult>(controller.GetStations("mmct"));
        var stations = Assert.IsAssignableFrom<List<Station>>(result.Value);

        Assert.Single(stations);
        Assert.Equal("MMCT", stations[0].Code);
    }
}
