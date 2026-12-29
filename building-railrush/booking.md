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
now that ef core know how to create table based on models, we run migration to create actual table.

````
dotnet ef migrations add AddBookingTables
dotnet ef database update
````

now we need to seed data for physical things like coaches, seats, which are permananent and already present in db. we will be use idempotent db seeder startup which will check if coaches are not present then only seed coaches so it dont crash or add duplicate rows.

created a seed function inside dbseeder, now in startup file we want db access( app db context ) we ask Dependency injection to gvie us appdbcontext instance. now we create a scope for appdbcontext, means it will run when application starts, we create temporary scope for its lifetime. also we dispose this scope when done. we call dbseeder seeder method to seed the data with the db we got.

now after having ui, and seeding data, we will create a booking endpoint to book btw two stations and on given journey date provided by user. create a controller ( endpoint ), now we need data from request body from frontend, if we send full booking table db details it contains extra fields like createdat , so we create a dto which will have fields only which our api needs from frontend or only fields we want to give to user.

to test our apis we need swagger so we dont have to connect to frontend to test them, install swashbuckle swagger ui , it will come in railrush.api.csproj as project reference, use swagger ui in program.cs, 

to debug it, don't run it with dotnet run it willl ignore breakpoints and directly execute, instead run run and debug or cmd + shift + y, in debug console you can type any variable btw breakpoints to inspect variables.

now to implement the create booking endpoint, first get the configured appdbcontext, validate the request dto fields, find total seats for the given train and class, filter out booked seats by checking passenger boooking seats. Now create a new instance of Booking object with the new details ( pnr, status...). - Create a new instance of entity when we need to add a new record in DB. Add the new booking object in Booking table and save changes async.
add data for passenger and passengerBooking table also.

now to send the response to frontend, we need response dto we can't send full booking dto ( extra fields etc).

fill up the details in new instance of bookingresponsedto, with per passenger details, loop through all the passengers create a list of them , and put that list in bookingresponsedto.





