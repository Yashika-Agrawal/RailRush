# Stage 1: Basic Route & Timetable

## The Problem
Model trains, stations, and the ordered list of stops a train makes (e.g., `12951 Rajdhani Express` departs New Delhi at 16:50, stops at Kota, and terminates at Mumbai Central at 08:35).

---

## Schema

```mermaid
erDiagram
    TRAINS ||--o{ TRAINSTOPS : "has"
    STATIONS ||--o{ TRAINSTOPS : "has"

    TRAINS {
        string id PK
        string name
        string code
    }

    STATIONS {
        string id PK
        string name
        string code UK
    }

    TRAINSTOPS {
        string id PK
        string train_id FK
        string station_id FK
        int sequence
        time arrival_time
        time departure_time
    }
```

---

## Questions This Solves

1. **What is the full route of a train in order?**
   Find the train's `id` in `trains` → fetch all matching rows in `trainstops` → sort by `sequence` (1, 2, 3...) → look up station names in `stations`.
2. **Which trains stop at a specific station?**
   Find the station's `id` in `stations` → fetch all matching rows in `trainstops` → look up train details in `trains`.
3. **Does a direct train exist from Station A to Station B?**
   Find both station IDs in `stations` → look for a `train_id` in `trainstops` that has both stations → check that `Station A's sequence < Station B's sequence` (ensures the train is going in the right direction).
4. **Where does a train start and end?**
   In `trainstops` for that train, the smallest `sequence` (no arrival time) is the **source**, and the largest `sequence` (no departure time) is the **destination**.
