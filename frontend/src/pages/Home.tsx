import React, { useEffect, useState } from 'react';
import { Button, Card, Input, RouteTimeline, StationPicker } from '../design/components/ui';

interface Station {
  id: string;
  code: string;
  name: string;
}

interface TrainResult {
  code: string;
  name: string;
  departureTime: string;
  arrivalTime: string;
  departureDateOffset: number | null;
  arrivalDateOffset: number | null;
}

interface ScheduleStop {
  code: string;
  name: string;
  arrivalTime: string | null;
  departureTime: string | null;
  sequence: number;
  arrivalDateOffset: number | null;
  departureDateOffset: number | null;
}

export const Home: React.FC = () => {
  const [values, setValues] = useState({ from: '', to: '', date: '', class: '3A' });
  const [errors, setErrors]=useState({ from: '', to: '', date: '', class: '' });
  const [submitted, setSubmitted]=useState(false);
  const [trains, setTrains] = useState<TrainResult[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string>('');
  const [selectedTrainCode, setSelectedTrainCode] = useState<string | null>(null);
  const [scheduleStops, setScheduleStops] = useState<ScheduleStop[]>([]);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
  const [scheduleError, setScheduleError] = useState('');

  useEffect(() => {
    const loadStations = async () => {
      try {
        const res = await fetch('https://localhost:7130/api/station');
        if (!res.ok) {
          const errorText=await res.text();
          setApiError(errorText);
          return;
        }
        const data: Station[] = await res.json();
        setStations(data);
      } catch (err) {
        console.error('Failed to load stations:', err);
      }
    };

    loadStations();
  }, []);

  const handleStationSelect = (field: 'from' | 'to', station: { code: string }) => {
    setValues((prev) => ({ ...prev, [field]: station.code }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };
  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleValidate = (value: typeof values) => {
    const nextErrors = { from: '', to: '', date: '', class: '' };

    if (!value.from.trim()) {
      nextErrors.from = 'Origin station is required';
    }
    if (!value.to.trim()) {
      nextErrors.to = 'Destination station is required';
    }
    if (!value.date.trim()) {
      nextErrors.date = 'Travel date is required';
    }
    if (!value.class.trim()) {
      nextErrors.class = 'Travel class is required';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = handleValidate(values);
    setErrors(nextErrors);

    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      setSubmitted(false);
      return;
    }

    setSubmitted(true);
    setIsLoading(true);
    setApiError('');
    setTrains([]);
    setSelectedTrainCode(null);
    setScheduleStops([]);
    setScheduleError('');
    try {
      const res = await fetch(
        `https://localhost:7130/api/train/search?from=${values.from}&to=${values.to}&date=${values.date}`
      );
      if (!res.ok) {
        const errorText = await res.text();
        setApiError(errorText || 'Failed to search trains.');
        return;
      }
      const data: TrainResult[] = await res.json();
      setTrains(data);
    } catch {
      setApiError('Unable to reach the server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewSchedule = async (trainCode: string) => {
    if (selectedTrainCode === trainCode) {
      setSelectedTrainCode(null);
      return;
    }

    setSelectedTrainCode(trainCode);
    setIsLoadingSchedule(true);
    setScheduleError('');
    setScheduleStops([]);

    try {
      const res = await fetch(`https://localhost:7130/api/train/${trainCode}/schedule`);
      if (!res.ok) {
        const errorText = await res.text();
        setScheduleError(errorText || 'Failed to load schedule.');
        return;
      }
      const data: ScheduleStop[] = await res.json();
      setScheduleStops(data);
    } catch {
      setScheduleError('Unable to reach the server. Please try again.');
    } finally {
      setIsLoadingSchedule(false);
    }
  };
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
        <form className="space-y-space-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-4">
            <div className="flex flex-col gap-1 w-full">
              <StationPicker
                label="From"
                stations={stations}
                value={values.from}
                onChange={(station) => handleStationSelect('from', station)}
                placeholder="Origin station"
              />
              {errors.from && (
                <p className="text-xs text-error font-medium flex items-center gap-1 mt-0.5">
                  <span>•</span> {errors.from}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1 w-full">
              <StationPicker
                label="To"
                stations={stations}
                value={values.to}
                onChange={(station) => handleStationSelect('to', station)}
                placeholder="Destination station"
              />
              {errors.to && (
                <p className="text-xs text-error font-medium flex items-center gap-1 mt-0.5">
                  <span>•</span> {errors.to}
                </p>
              )}
            </div>
            <Input
              label="Date"
              name="date"
              type="date"
              value={values.date}
              onChange={handleFormChange}
              error={errors.date}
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
                name="class"
                value={values.class}
                onChange={handleFormChange}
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
            {submitted && (
              <p className="text-xs text-text-2 mr-auto">
                Ready to search {values.from} → {values.to} on {values.date} ({values.class})
              </p>
            )}
            <Button type="submit" variant="primary" disabled={isLoading}>
              {isLoading ? 'Searching...' : 'Search Trains'}
            </Button>
          </div>
        </form>
      </Card>
      {isLoading && (
        <Card className="max-w-3xl">
          <p className="text-sm text-text-2">Searching for trains...</p>
        </Card>
      )}
      {!isLoading && apiError && (
        <Card className="max-w-3xl border-error">
          <p className="text-sm text-error font-medium">{apiError}</p>
        </Card>
      )}
      {!isLoading && !apiError && submitted && trains.length === 0 && (
        <Card className="max-w-3xl">
          <p className="text-sm text-text-2">
            No trains found for this route and date.
          </p>
        </Card>
      )}
      {!isLoading && !apiError && trains.length > 0 && (
        <div className="space-y-space-4">
          {trains.map((train) => {
            const isExpanded = selectedTrainCode === train.code;
            return (
              <Card key={train.code} className="max-w-3xl space-y-space-4">
                <div className="flex items-center justify-between gap-space-4">
                  <div>
                    <p className="font-bold">
                      {train.code} — {train.name}
                    </p>
                    <p className="text-sm text-text-2">
                      {train.departureTime} → {train.arrivalTime}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleViewSchedule(train.code)}
                  >
                    {isExpanded ? 'Hide Schedule' : 'View Schedule'}
                  </Button>
                </div>

                {isExpanded && (
                  <div className="pt-space-3 border-t border-border/50">
                    {isLoadingSchedule && (
                      <p className="text-sm text-text-2">Loading schedule...</p>
                    )}
                    {!isLoadingSchedule && scheduleError && (
                      <p className="text-sm text-error font-medium">{scheduleError}</p>
                    )}
                    {!isLoadingSchedule && !scheduleError && scheduleStops.length > 0 && (
                      <RouteTimeline
                        stops={scheduleStops.map((stop) => ({
                          code: stop.code,
                          name: stop.name,
                          time: stop.departureTime ?? stop.arrivalTime ?? '--:--',
                          dayOffset: stop.departureDateOffset ?? stop.arrivalDateOffset ?? 0,
                        }))}
                      />
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
