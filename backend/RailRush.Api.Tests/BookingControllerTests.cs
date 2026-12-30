using Microsoft.AspNetCore.Mvc;
using RailRush.Api.Controllers;
using RailRush.Api.Dtos;
using RailRush.Api.Models;

namespace RailRush.Api.Tests;

public class BookingControllerTests
{
    private static readonly DateOnly JourneyDate = new(2026, 12, 9);

    private static (Train train, Coach coach, List<Seat> seats) SeedTrainWithSeats(
        Data.AppDbContext db,
        int seatCount)
    {
        var mmct = new Station { Id = Guid.NewGuid(), Code = "MMCT", Name = "Mumbai Central" };
        var brc = new Station { Id = Guid.NewGuid(), Code = "BRC", Name = "Vadodara" };
        var ndls = new Station { Id = Guid.NewGuid(), Code = "NDLS", Name = "New Delhi" };
        var train = new Train { Id = Guid.NewGuid(), Code = "12951", Name = "Rajdhani Express" };
        var coach = new Coach { Id = Guid.NewGuid(), TrainId = train.Id, CoachNumber = "B1", Class = "3A" };

        db.Stations.AddRange(mmct, brc, ndls);
        db.Trains.Add(train);
        db.TrainStops.AddRange(
            new TrainStop { Id = Guid.NewGuid(), TrainId = train.Id, StationId = mmct.Id, Sequence = 1 },
            new TrainStop { Id = Guid.NewGuid(), TrainId = train.Id, StationId = brc.Id, Sequence = 2 },
            new TrainStop { Id = Guid.NewGuid(), TrainId = train.Id, StationId = ndls.Id, Sequence = 3 }
        );
        db.Coaches.Add(coach);

        var seats = Enumerable.Range(1, seatCount)
            .Select(n => new Seat { Id = Guid.NewGuid(), CoachId = coach.Id, SeatNumber = n, BerthType = "LB" })
            .ToList();
        db.Seats.AddRange(seats);
        db.SaveChanges();

        return (train, coach, seats);
    }

    private static BookingRequestDto MakeRequest(
        string from = "MMCT",
        string to = "NDLS",
        int passengerCount = 1,
        string trainCode = "12951")
    {
        return new BookingRequestDto
        {
            TrainCode = trainCode,
            From = from,
            To = to,
            JourneyDate = JourneyDate,
            TravelClass = "3A",
            Passengers = Enumerable.Range(1, passengerCount)
                .Select(i => new PassengerRequestDto { Name = $"Passenger {i}", Age = 25, Gender = "F" })
                .ToList()
        };
    }

    [Fact]
    public async Task CreateBooking_ReturnsBadRequest_WhenPassengerCountIsZero()
    {
        using var db = TestDbFactory.Create();
        SeedTrainWithSeats(db, 2);
        var controller = new BookingController(db);

        var result = await controller.CreateBooking(MakeRequest(passengerCount: 0));

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task CreateBooking_ReturnsBadRequest_WhenPassengerCountExceedsSix()
    {
        using var db = TestDbFactory.Create();
        SeedTrainWithSeats(db, 10);
        var controller = new BookingController(db);

        var result = await controller.CreateBooking(MakeRequest(passengerCount: 7));

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task CreateBooking_ReturnsBadRequest_WhenRouteIsReversedOrSame()
    {
        using var db = TestDbFactory.Create();
        SeedTrainWithSeats(db, 2);
        var controller = new BookingController(db);

        Assert.IsType<BadRequestObjectResult>(await controller.CreateBooking(MakeRequest(from: "NDLS", to: "MMCT")));
        Assert.IsType<BadRequestObjectResult>(await controller.CreateBooking(MakeRequest(from: "MMCT", to: "MMCT")));
    }

    [Fact]
    public async Task CreateBooking_AssignsDistinctSeats_AndReturnsConfirmedResponse()
    {
        using var db = TestDbFactory.Create();
        SeedTrainWithSeats(db, 4);
        var controller = new BookingController(db);

        var result = Assert.IsType<OkObjectResult>(await controller.CreateBooking(MakeRequest(passengerCount: 2)));
        var response = Assert.IsType<BookingResponseDto>(result.Value);

        Assert.Equal("Confirmed", response.Status);
        Assert.StartsWith("RR", response.Pnr);
        Assert.Equal(2, response.Passengers.Count);
        Assert.Equal(2, response.Passengers.Select(p => p.SeatNumber).Distinct().Count());
        Assert.Equal(2, db.PassengerBookings.Count());
    }

    [Fact]
    public async Task CreateBooking_AllowsSharingSeat_ForNonOverlappingSegments()
    {
        using var db = TestDbFactory.Create();
        SeedTrainWithSeats(db, seatCount: 1);
        var controller = new BookingController(db);

        var first = Assert.IsType<OkObjectResult>(await controller.CreateBooking(MakeRequest(from: "MMCT", to: "BRC")));
        var second = Assert.IsType<OkObjectResult>(await controller.CreateBooking(MakeRequest(from: "BRC", to: "NDLS")));

        var r1 = Assert.IsType<BookingResponseDto>(first.Value);
        var r2 = Assert.IsType<BookingResponseDto>(second.Value);

        Assert.Equal(r1.Passengers[0].SeatNumber, r2.Passengers[0].SeatNumber);
        Assert.Equal(2, db.PassengerBookings.Count());
    }

    [Fact]
    public async Task CreateBooking_RejectsSecondBooking_ForOverlappingSegmentWhenOnlyOneSeatExists()
    {
        using var db = TestDbFactory.Create();
        SeedTrainWithSeats(db, seatCount: 1);
        var controller = new BookingController(db);

        var first = await controller.CreateBooking(MakeRequest(from: "MMCT", to: "NDLS"));
        var second = await controller.CreateBooking(MakeRequest(from: "BRC", to: "NDLS"));

        Assert.IsType<OkObjectResult>(first);
        Assert.IsType<BadRequestObjectResult>(second);
    }
}
