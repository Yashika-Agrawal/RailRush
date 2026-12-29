import React, { useState } from 'react';
import { Button, Card, RouteTimeline } from '../design/components/ui';
import { BookingForm } from './BookingForm';
import { apiFetchJson } from '../lib/api';
import type { ScheduleStop, TrainResult } from '../types/train';

interface TrainResultCardProps {
  train: TrainResult;
  from: string;
  to: string;
  journeyDate: string;
  travelClass: string;
}

export const TrainResultCard: React.FC<TrainResultCardProps> = ({
  train,
  from,
  to,
  journeyDate,
  travelClass,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [stops, setStops] = useState<ScheduleStop[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const handleToggleSchedule = async () => {
    if (isExpanded) {
      setIsExpanded(false);
      return;
    }

    setIsExpanded(true);
    if (stops.length > 0) return;

    setIsLoading(true);
    setError('');
    try {
      const data = await apiFetchJson<ScheduleStop[]>(`/api/train/${train.code}/schedule`);
      setStops(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load schedule.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="max-w-3xl space-y-space-4">
      <div className="flex items-center justify-between gap-space-4">
        <div>
          <p className="font-bold">
            {train.code} — {train.name}
          </p>
          <p className="text-sm text-text-2">
            {train.departureTime} → {train.arrivalTime}
          </p>
        </div>
        <div className="flex items-center gap-space-2">
          <Button type="button" variant="secondary" onClick={handleToggleSchedule}>
            {isExpanded ? 'Hide Schedule' : 'View Schedule'}
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => setIsBookingOpen((prev) => !prev)}
          >
            {isBookingOpen ? 'Cancel' : 'Book Now'}
          </Button>
        </div>
      </div>

      {isBookingOpen && (
        <BookingForm
          train={train}
          from={from}
          to={to}
          journeyDate={journeyDate}
          travelClass={travelClass}
        />
      )}

      {isExpanded && (
        <div className="pt-space-3 border-t border-border/50">
          {isLoading && <p className="text-sm text-text-2">Loading schedule...</p>}
          {!isLoading && error && (
            <p className="text-sm text-error font-medium">{error}</p>
          )}
          {!isLoading && !error && stops.length > 0 && (
            <RouteTimeline
              stops={stops.map((stop) => ({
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
};
