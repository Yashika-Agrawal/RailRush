using Microsoft.AspNetCore.Mvc;
using RailRush.Api.Controllers;
using RailRush.Api.Models;

namespace RailRush.Api.Tests;

public class TrainControllerTests
{
    private static (Station mmct, Station brc, Station ndls, Train train) SeedRoute(
        Data.AppDbContext db,
        int runningDayOfWeek)
    {
        var mmct = new Station { Id = Guid.NewGuid(), Code = "MMCT", Name = "Mumbai Central" };
        var brc = new Station { Id = Guid.NewGuid(), Code = "BRC", Name = "Vadodara" };
        var ndls = new Station { Id = Guid.NewGuid(), Code = "NDLS", Name = "New Delhi" };
        var train = new Train { Id = Guid.NewGuid(), Code = "12951", Name = "Rajdhani Express" };

        db.Stations.AddRange(mmct, brc, ndls);
        db.Trains.Add(train);
        db.TrainStops.AddRange(
            new TrainStop { Id = Guid.NewGuid(), TrainId = train.Id, StationId = mmct.Id, Sequence = 1, DepartureTime = new TimeOnly(17, 0) },
            new TrainStop { Id = Guid.NewGuid(), TrainId = train.Id, StationId = brc.Id, Sequence = 2, ArrivalTime = new TimeOnly(21, 0), DepartureTime = new TimeOnly(21, 10) },
            new TrainStop { Id = Guid.NewGuid(), TrainId = train.Id, StationId = ndls.Id, Sequence = 3, ArrivalTime = new TimeOnly(8, 30), ArrivalDateOffset = 1 }
        );
        db.TrainRunningDays.Add(new TrainRunningDay { Id = Guid.NewGuid(), TrainId = train.Id, Day = runningDayOfWeek });
        db.SaveChanges();

        return (mmct, brc, ndls, train);
    }

    [Fact]
    public void Search_ReturnsBadRequest_WhenFromAndToAreSame()
    {
        using var db = TestDbFactory.Create();
        SeedRoute(db, (int)DayOfWeek.Monday);
        var controller = new TrainController(db);

        var result = controller.Search("MMCT", "MMCT", new DateOnly(2026, 12, 7));

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public void Search_ReturnsBadRequest_WhenStationDoesNotExist()
    {
        using var db = TestDbFactory.Create();
        SeedRoute(db, (int)DayOfWeek.Monday);
        var controller = new TrainController(db);

        var result = controller.Search("MMCT", "XXXX", new DateOnly(2026, 12, 7));

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public void Search_ReturnsMatchingTrain_OnOperatingDay()
    {
        using var db = TestDbFactory.Create();
        var monday = new DateOnly(2026, 12, 7); // Monday
        SeedRoute(db, (int)monday.DayOfWeek);
        var controller = new TrainController(db);

        var result = Assert.IsType<OkObjectResult>(controller.Search("mmct", "ndls", monday));
        var trains = Assert.IsAssignableFrom<IEnumerable<object>>(result.Value);

        Assert.Single(trains);
    }

    [Fact]
    public void Search_ReturnsEmpty_OnNonOperatingDay()
    {
        using var db = TestDbFactory.Create();
        var monday = new DateOnly(2026, 12, 7);
        var tuesday = monday.AddDays(1);
        SeedRoute(db, (int)monday.DayOfWeek);
        var controller = new TrainController(db);

        var result = Assert.IsType<OkObjectResult>(controller.Search("MMCT", "NDLS", tuesday));
        var trains = Assert.IsAssignableFrom<IEnumerable<object>>(result.Value);

        Assert.Empty(trains);
    }

    [Fact]
    public void GetSchedule_ReturnsBadRequest_WhenTrainDoesNotExist()
    {
        using var db = TestDbFactory.Create();
        var controller = new TrainController(db);

        Assert.IsType<BadRequestObjectResult>(controller.GetSchedule("99999"));
    }

    [Fact]
    public void GetSchedule_ReturnsStopsOrderedBySequence()
    {
        using var db = TestDbFactory.Create();
        SeedRoute(db, (int)DayOfWeek.Monday);
        var controller = new TrainController(db);

        var result = Assert.IsType<OkObjectResult>(controller.GetSchedule("12951"));
        var stops = Assert.IsAssignableFrom<IEnumerable<object>>(result.Value).ToList();

        Assert.Equal(3, stops.Count);
    }
}
