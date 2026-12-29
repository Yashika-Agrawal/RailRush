import React, { useEffect, useState } from 'react';
import { Card } from '../design/components/ui';
import { TrainResultCard } from '../components/TrainResultCard';
import { TrainSearchForm } from '../components/TrainSearchForm';
import { apiFetchJson } from '../lib/api';
import type { SearchFormValues, Station, TrainResult } from '../types/train';

export const Home: React.FC = () => {
  const [stations, setStations] = useState<Station[]>([]);
  const [trains, setTrains] = useState<TrainResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [searchParams, setSearchParams] = useState<SearchFormValues | null>(null);
  useEffect(() => {
    const loadStations = async () => {
      try {
        const data = await apiFetchJson<Station[]>('/api/station');
        setStations(data);
      } catch (err) {
        setApiError(err instanceof Error ? err.message : 'Unable to load stations.');
      }
    };

    loadStations();
  }, []);

  const handleSearch = async (values: SearchFormValues) => {
    setHasSearched(true);
    setIsLoading(true);
    setApiError('');
    setTrains([]);
    setSearchParams(values);

    try {
      const data = await apiFetchJson<TrainResult[]>(
        `/api/train/search?from=${values.from}&to=${values.to}&date=${values.date}`
      );
      setTrains(data);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to reach the server.');
    } finally {
      setIsLoading(false);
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

      <TrainSearchForm
        stations={stations}
        isLoading={isLoading}
        onSearch={handleSearch}
      />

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
      {!isLoading && !apiError && hasSearched && trains.length === 0 && (
        <Card className="max-w-3xl">
          <p className="text-sm text-text-2">No trains found for this route and date.</p>
        </Card>
      )}
      {!isLoading && !apiError && trains.length > 0 && searchParams && (
        <div className="space-y-space-4">
          {trains.map((train) => (
            <TrainResultCard
              key={train.code}
              train={train}
              from={searchParams.from}
              to={searchParams.to}
              journeyDate={searchParams.date}
              travelClass={searchParams.class}
            />
          ))}
        </div>
      )}
    </div>
  );
};
