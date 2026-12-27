# RailRush: How Train Search Works (End-to-End)

![RailRush Train Search End-to-End Flow](./diagrams/train-search-flow.jpg)

## Step-by-step Walkthrough

1. **React UI (`TrainSearchForm.tsx` → `Home.tsx`)**
   The user picks `From`, `To`, and `Date` and clicks **Search Trains**. `TrainSearchForm` validates the inputs and passes them to `handleSearch` in `Home.tsx`, which sets `isLoading = true` and clears any previous results or errors.

2. **HTTP GET + CORS (`lib/api.ts`)**
   `apiFetchJson` sends `GET https://localhost:7130/api/train/search?from=MMCT&to=NDLS&date=2026-12-09`. Because the frontend (`localhost:5173`) and backend (`localhost:7130`) are on different origins, `Program.cs` applies the `"AllowFrontend"` CORS policy so the browser allows the request.

3. **ASP.NET Core API (`TrainController.Search`)**
   ASP.NET Core routes the request to `TrainController.Search`, binds `from`, `to`, and `date`, normalizes the station codes (`.Trim().ToLower()`), and checks for invalid inputs (returning `400 Bad Request` if missing, unknown, or identical).

4. **EF Core (`AppDbContext`)**
   Entity Framework Core translates the LINQ queries into parameterized SQL for PostgreSQL.

5. **PostgreSQL Database**
   Queries `Stations` (to resolve `from` and `to`), joins `TrainStops` (matching routes where `fromStop.Sequence < toStop.Sequence`), checks `TrainRunningDays` (accounting for `DepartureDateOffset`), and joins `Trains` for the train code and name.

6. **JSON Response & React Render (`Home.tsx` → `TrainResultCard.tsx`)**
   ASP.NET Core serializes the matching trains into `200 OK` JSON. `apiFetchJson` checks `res.ok`, parses `res.json()`, and `Home.tsx` calls `setTrains(data)` (with `finally` setting `isLoading = false`) to render each `<TrainResultCard />`.
