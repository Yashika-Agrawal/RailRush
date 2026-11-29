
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
    }
    //Db<entity> represents a table in DB
    public DbSet<Train> Trains { get; set; }
    public DbSet<Station> Stations { get; set; }
    public DbSet<TrainStop> TrainStops { get; set; }
    public DbSet<TrainRunningDay> TrainRunningDays { get; set; }
}
