# RailRush — Backend Setup & .NET Architecture Notes

A crisp reference of how the `.NET 10` backend is structured, why each file exists, and how it connects to PostgreSQL locally vs. in Docker.

---

## 1. Project Files (`.csproj` vs `.slnx`)

| File | What It Is | JS / Frontend Equivalent |
| :--- | :--- | :--- |
| `RailRush.Api.csproj` | Project file: defines `.NET` version (`net10.0`) and NuGet packages. | `package.json` |
| `RailRush.slnx` | Solution file: groups one or more `.csproj` projects together (e.g., API + future Tests). | Monorepo workspace |
| `Program.cs` | Entry point: registers services (DB, Controllers) and HTTP middleware pipeline. | `main.tsx` / `index.ts` |
| `Controllers/` | Classes that handle incoming HTTP routes (e.g., `/api/trains/search`). | Route handlers |

---

## 2. Why We Need a Connection String Even With Docker

**Docker** only *runs* PostgreSQL — your `.NET` app is a separate process and still needs to know **where** Postgres is and **how** to log in.

### Local Development vs. Production (Docker)

| Environment | How `.NET` Runs | Postgres `Host` | Where Config Comes From |
| :--- | :--- | :--- | :--- |
| **Local Dev** (your Mac) | `dotnet run` / `F5` on macOS | `127.0.0.1` (mapped port `5432`) | `appsettings.Development.json` |
| **Production** (Ubuntu VM) | Inside `backend` Docker container | `postgres` (Docker service name on `internal-net`) | Environment variable `ConnectionStrings__DefaultConnection` (from `.env`) |

### `appsettings.json` vs `appsettings.Development.json`
- **`appsettings.json`**: Base settings loaded in **all** environments (never put real passwords here).
- **`appsettings.Development.json`**: Loaded automatically **only** when running locally (`Development` mode), overriding `appsettings.json`.
- **Environment Variables**: Highest priority — in production Docker Compose, `.NET` automatically reads `ConnectionStrings__DefaultConnection` (double underscore `__` = nested JSON `:`) and overrides everything else.

---

## 3. NuGet Packages Installed (and Why)

1. **`Npgsql.EntityFrameworkCore.PostgreSQL` (`10.x`)** — The PostgreSQL driver for Entity Framework Core (lets C# talk to Postgres).
2. **`Microsoft.EntityFrameworkCore.Design` (`10.x`)** — Design-time tools needed to generate and run database migrations (`dotnet ef migrations`).
*(Must match `10.x` because our project targets `net10.0`.)*

---

## 4. How EF Core Connects Code to Tables

```text
Models/*.cs (C# classes)  ──▶  AppDbContext.cs  ──▶  EF Migration  ──▶  PostgreSQL Tables
```

1. **Models** define the shape of each table (`Train`, `Station`, `TrainStop`, `TrainRunningDay`).
2. **`AppDbContext`** maps those classes to Postgres tables and enforces constraints (`UNIQUE`, foreign keys).
3. **Migrations** generate versioned C# + SQL scripts whenever our schema evolves, so database changes are tracked in Git.

---

## 5. Models & C# Basics

- **`{ get; set; }` (Properties):** Lets EF Core read values when saving to Postgres and write values when loading rows back into C# objects.
- **`TimeOnly?` (Nullable time):** Maps to Postgres `time` (without a date). The `?` means it can be `null` (origin has no arrival; destination has no departure).
- **Navigation Properties (`public Train Train { get; set; } = null!;`):** Tell EF Core that `TrainId` is a Foreign Key to `Train`, and let us write `stop.Train.Name` in queries.
- **`DayOfWeek` enum:** Built-in C# enum (`0 = Sunday .. 6 = Saturday`) stored as an `int` in Postgres.
