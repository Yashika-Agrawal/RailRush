using Microsoft.EntityFrameworkCore;
using RailRush.Api.Data;

namespace RailRush.Api.Tests;

internal static class TestDbFactory
{
    public static AppDbContext Create()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }
}
