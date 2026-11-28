# Stage 2: Overnight & Multi-Day Journeys

## The Problem
Train `12951` departs New Delhi at `16:50` and arrives at Mumbai Central at `08:35` the next morning.
With only `time`, subtracting `08:35 - 16:50` gives a negative duration because the database has no idea `08:35` is on the **next day**. Some Indian trains even run across 4–5 days.

---

## Decision 1: `timestamp` vs `time + day_offset`

### Approach A: Using `timestamp` (Date + Time) — ❌ Causes massive duplication
Because `12951` runs every day, storing real dates forces you to repeat the entire route for every single calendar date:

| train_id | station | sequence | arrival_time | departure_time |
| :--- | :--- | :--- | :--- | :--- |
| 12951 | New Delhi | 1 | null | **2026-11-28** 16:50 |
| 12951 | Kota | 2 | **2026-11-28** 23:55 | **2026-11-29** 00:05 |
| 12951 | Mumbai | 3 | **2026-11-29** 08:35 | null |
| 12951 | New Delhi | 1 | null | **2026-11-29** 16:50 |
| 12951 | Kota | 2 | **2026-11-29** 23:55 | **2026-11-30** 00:05 |
| 12951 | Mumbai | 3 | **2026-11-30** 08:35 | null |
| *...repeats 365 times/year!* | | | | |

* 3 stops × 365 days = **1,095 rows/year** for a single train.
* Changing Kota's time means updating hundreds of rows.

### Approach B: Using `time` + `day_offset` — ✅ Clean & stored once
Store the timetable as a **reusable template** using relative day offsets (`0`, `1`, `2`...) from the train's departure date.

---

## Decision 2: Why TWO Offsets (`arrival_day_offset` & `departure_day_offset`) Instead of One `day_count`?

1. **The Midnight Halt Edge Case:**
   Suppose a train arrives at Kota at **`23:55`** (Day 0) and departs 10 minutes later at **`00:05`** (Day 1).
   - With a single `day_count` column, you can't represent both accurately (`00:05` would either look earlier than `23:55`, or `23:55` would be pushed a full day late).
   - Separate `arrival_day_offset` (`0`) and `departure_day_offset` (`1`) make midnight halts completely unambiguous.
2. **Cleaner 0-Based Date Math:**
   Using `0, 1, 2...` instead of `1, 2, 3...` means you simply add `start_date + offset` directly (no `- 1` everywhere).

### Sample Data (`trainstops`)

| train_id | station | seq | arrival_time | departure_time | arrival_day_offset | departure_day_offset |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 12951 | New Delhi | 1 | null | 16:50 | null | **0** |
| 12951 | Kota | 2 | 23:55 | 00:05 | **0** | **1** |
| 12951 | Mumbai | 3 | 08:35 | null | **1** | null |

* Only **3 rows forever**, no matter how many years the train runs.
* `NULL` offsets match `NULL` times (source has no arrival; destination has no departure).

---

## Updated Schema (`trainstops`)

```mermaid
erDiagram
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
```

---

## Questions This Solves

1. **How long is the journey between any two stops?**
   Take `(dest.arrival_day_offset - origin.departure_day_offset) × 24h` + `(dest.arrival_time - origin.departure_time)`.
   Example (New Delhi → Mumbai): `(1 - 0) × 24h + (08:35 - 16:50)` = **15h 45m**.
2. **If a train starts on Nov 28, what date does it reach Mumbai?**
   Add `arrival_day_offset` to the start date → `Nov 28 + 1 = Nov 29 at 08:35`.
3. **What if a train halts across midnight (23:55 → 00:05)?**
   Arrival date = `Nov 28 + 0 = Nov 28 23:55`; Departure date = `Nov 28 + 1 = Nov 29 00:05`. Halt duration = **10 minutes**.
