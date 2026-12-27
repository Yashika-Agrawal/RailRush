building bookings for my project, added coaches, seats, bookings and passengers in db, one mistake i did was added passenger id in seats table, so seat which is physical object gets permananetly one passanger assigned , and we should not change passenger id in seats table, seats table is a physical object which will present permanently.

now if i add seat id in passenger table to denote the seat belongs to a passenger, there will come a issue if one passenger rahul books another seat for next month, then seat_id cannot contains multiple seat ids. passenger is a real person not a paticular journey.

a booking table represents one reservation transaction like if i do booking for 4 passenger we all share same pr but diff seat allocation. So one booking can have multiple passengers, one passenger can be part of multiple bookings. added a junction table passenger_bookings.

Now to add this db design into c# models, created class files with the entities.

![Coach model in C#](./assets/coach-model.png)

Here train id is fk so added Train to load full train row so it cna give train id to coach. this is called navigation properties.

To let ef core know about these models/ tables we add Dbset in appdbcontext.

    public DbSet<Passenger> Passengers { get; set; }
    public DbSet<Booking> Bookings { get; set; }
    public DbSet<PassengerBooking> PassengerBookings { get; set; }

Now to let ef core know rules of fields / properties, we give it in appdbcontext like a coach number sohuld be unique or a coach number should be unique in a table, but not unique globally, other train can have that coach number, this is how we define the rules:

```csharp
modelBuilder.Entity<Coach>()
    .HasIndex(c => new { c.TrainId, c.CoachNumber }).IsUnique();
modelBuilder.Entity<Seat>()
    .HasIndex(s => new { s.CoachId, s.SeatNumber }).IsUnique();
modelBuilder.Entity<Booking>()
    .HasIndex(b => b.Pnr).IsUnique();
```


