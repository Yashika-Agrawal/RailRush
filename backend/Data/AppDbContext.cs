
using Microsoft.EntityFrameworkCore;
using RailRush.Api.Models;

namespace RailRush.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Train>().HasIndex(t => t.Code).IsUnique();
        //Train id and sequence combined should be unique
        modelBuilder.Entity<TrainStop>()
        .HasIndex(ts => new { ts.TrainId, ts.Sequence })
        .IsUnique();
        modelBuilder.Entity<Station>()
        .HasIndex(s => s.Code).IsUnique();
        modelBuilder.Entity<TrainRunningDay>()
        .HasIndex(trd => new { trd.TrainId, trd.Day }).IsUnique();
        modelBuilder.Entity<Coach>()
        .HasIndex(c => new { c.TrainId, c.CoachNumber }).IsUnique();
        modelBuilder.Entity<Seat>()
        .HasIndex(s => new { s.CoachId, s.SeatNumber }).IsUnique();
        modelBuilder.Entity<Booking>()
        .HasIndex(b => b.Pnr).IsUnique();
    }
    //Db<entity> represents a table in DB
    public DbSet<Train> Trains { get; set; }
    public DbSet<Station> Stations { get; set; }
    public DbSet<TrainStop> TrainStops { get; set; }
    public DbSet<TrainRunningDay> TrainRunningDays { get; set; }
    public DbSet<Coach> Coaches { get; set; }
    public DbSet<Seat> Seats { get; set; }
    public DbSet<Passenger> Passengers { get; set; }
    public DbSet<Booking> Bookings { get; set; }
    public DbSet<PassengerBooking> PassengerBookings { get; set; }
}
