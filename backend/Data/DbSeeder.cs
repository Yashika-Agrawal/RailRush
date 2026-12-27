using RailRush.Api.Data;
using RailRush.Api.Models;
public static class DbSeeder
{
    public static void SeedCoachesAndSeats(AppDbContext db)
    {
        if (db.Coaches.Any())
        {
            return;
        }
        var trains = db.Trains.ToList();
        var coachTemplates = new[]
        {
            (Number: "B1", Class: "3A"),
            (Number: "B2", Class: "3A"),
            (Number: "A1", Class: "2A"),
            (Number: "S1", Class: "SL"),
        };
        foreach (var train in trains)
        {
            foreach (var template in coachTemplates)
            {
                var coach = new Coach
                {
                    Id = Guid.NewGuid(),
                    CoachNumber = template.Number,
                    Class = template.Class,
                    TrainId = train.Id
                };
                db.Coaches.Add(coach);
                for (int seatNum = 1; seatNum <= 8; seatNum++)
                {
                    db.Seats.Add(new Seat()
                    {
                        Id = Guid.NewGuid(),
                        SeatNumber = seatNum,
                        BerthType = seatNum % 2 == 0 ? "Upper" : "Lower",
                        CoachId = coach.Id,
                    });
                }
            }
        }
        db.SaveChanges();
    }
}