# Stage 3: Weekly Running Schedule

## The Problem
Not every train runs daily. For example:
- `12951 Rajdhani Express` runs every day (Mon–Sun).
- `22210 Duronto Express` runs only on **Tue & Sat**.
- `12904 Golden Temple Mail` runs on **Mon, Wed, Fri**.

When a user searches for trains on **Tuesday, 15th Dec**, we must only show trains that actually operate on that day.

---

## Decision & Trade-off

| Option | Example | Verdict |
| :--- | :--- | :--- |
| **1. Comma-separated string** in `trains` | `"MON,WED,FRI"` | ❌ Violates First Normal Form (1NF); slow/messy to search and index |
| **2. 7 boolean columns** in `trains` | `runs_mon`, `runs_tue`... | ⚠️ Works (fixed 7 days), no join needed, but adds 7 columns to `trains` |
| **3. Separate table** `train_running_days` | `(12904, MON)`, `(12904, WED)` | ✅ Clean, normalized, and directly queryable/indexable by day |

We chose **Option 3 (`train_running_days`)**:
- Running days belong to the **train** (specifically, the day it departs its **origin station**, `departure_day_offset = 0`).
- Each row is one `(train_id, day_of_week)` pair.

### Sample Data (`train_running_days`)

| train_id | day_of_week |
| :--- | :--- |
| 22210 | TUE |
| 22210 | SAT |
| 12904 | MON |
| 12904 | WED |
| 12904 | FRI |

---

## Updated Schema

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

    TRAIN_RUNNING_DAYS {
        string train_id FK
        string day_of_week
    }
```

---

## Questions This Solves

1. **Which trains depart their origin on Tuesday?**
   Look up all rows in `train_running_days` where `day_of_week = TUE` → fetch train details from `trains`.
2. **Does train `12904` run on a specific calendar date (e.g., 15th Dec)?**
   Convert `15th Dec` to its day of the week (Tuesday) → check if `(12904, TUE)` exists in `train_running_days`.
3. **Edge Case — Boarding at an intermediate station after midnight:**
   Suppose a train leaves New Delhi on **Monday at 22:00** (`departure_day_offset = 0`) and departs Kota on **Tuesday at 02:30** (`departure_day_offset = 1`).
   - User searches: *"Trains from Kota on **Tuesday**."*
   - Since Kota has `departure_day_offset = 1`, the train actually started `1` day earlier → **Monday**.
   - So we check `train_running_days` for **Monday** (not Tuesday)!
