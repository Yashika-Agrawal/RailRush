import React, { useState} from 'react';
import { Button, Card, Input } from '../design/components/ui';

export const Home: React.FC = () => {
  interface TrainResult {
  code: string;
  name: string;
  departureTime: string;
  arrivalTime: string;
}
  const [from, setFrom] = useState('MMCT');
  const [to, setTo] = useState('NDLS');
  const [date, setDate] = useState('2026-12-09');
  const [travelClass, setTravelClass] = useState('3A');
  const [trains, setTrains] = useState<TrainResult[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const res=  await fetch(`https://localhost:7130/api/train/search?from=${from}&to=${to}&date=${date}`);
    const data = await res.json();
    setTrains(data);
  }
      

  return (
    <div className="space-y-space-8">
      <section className="space-y-space-2 max-w-[720px]">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
          Night-Service Timetable &amp; Reservation
        </h1>
        <p className="text-text-2 text-base font-body">
          Search express routes, check live coach availability, and book Tatkal berths.
        </p>
      </section>

      <Card className="max-w-3xl">
        <form onSubmit={handleSearch} className="space-y-space-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-4">
            <Input
              label="From"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="Origin station"
              isDataMono
            />
            <Input
              label="To"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="Destination station"
              isDataMono
            />
            <Input
              label="Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              isDataMono
            />
            <div className="flex flex-col gap-1 w-full">
              <label
                htmlFor="home-class-select"
                className="text-[13px] font-semibold text-text-2 tracking-[0.04em] uppercase select-none"
              >
                Class
              </label>
              <select
                id="home-class-select"
                value={travelClass}
                onChange={(e) => setTravelClass(e.target.value)}
                className="h-[44px] w-full px-space-3 bg-surface-1 text-text border border-border-strong rounded-sm text-sm transition-all duration-fast focus:outline-none focus:border-action focus:ring-1 focus:ring-action"
              >
                <option value="1A">1A · First AC</option>
                <option value="2A">2A · AC 2 Tier</option>
                <option value="3A">3A · AC 3 Tier</option>
                <option value="SL">SL · Sleeper</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-space-3 pt-space-2 border-t border-border/50">
            <Button type="submit" variant="primary">
              Search Trains
            </Button>
          </div>
        </form>
      </Card>

      {trains.map((train) => (
      <Card key={train.code} className="max-w-3xl">
        <p className="font-bold">{train.code} — {train.name}</p>
        <p>{train.departureTime} → {train.arrivalTime}</p>
      </Card>
    ))}
    </div>
  );
};
