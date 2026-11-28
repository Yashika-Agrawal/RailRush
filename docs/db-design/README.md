# RailRush — Database Design Evolution

A step-by-step log of how the RailRush database schema evolves as new real-world railway requirements come up.

## Stages

| Stage | Topic | Key Addition |
| :--- | :--- | :--- |
| [01 — Basic Route & Timetable](./01-basic-route.md) | Trains, stations, ordered stops | `trains`, `stations`, `trainstops` (`sequence`) |
| [02 — Overnight Journeys](./02-overnight-journeys.md) | Multi-day duration & midnight halts | `arrival_day_offset`, `departure_day_offset` in `trainstops` |
| [03 — Weekly Running Schedule](./03-running-days.md) | Trains running on specific weekdays | `train_running_days` table |

---

## Current Latest Schema

```mermaid
erDiagram
    TRAINS ||--o{ TRAINSTOPS : "has"
    STATIONS ||--o{ TRAINSTOPS : "has"
    TRAINS ||--o{ TRAIN_RUNNING_DAYS : "runs on"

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
        int arrival_day_offset
        int departure_day_offset
    }

    TRAIN_RUNNING_DAYS {
        string train_id FK
        string day_of_week
    }
```
