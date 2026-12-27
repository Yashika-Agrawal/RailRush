import React, { useState } from 'react';
import { Button, Input } from '../design/components/ui';

export const BookingForm: React.FC = () => {
  const [passengerIds, setPassengerIds] = useState<number[]>([1]);
  const [nextId, setNextId] = useState(2);

  const handleAddPassenger = () => {
    if (passengerIds.length >= 6) return;
    setPassengerIds((prev) => [...prev, nextId]);
    setNextId((prev) => prev + 1);
  };

  const handleRemovePassenger = (id: number) => {
    if (passengerIds.length <= 1) return;
    setPassengerIds((prev) => prev.filter((p) => p !== id));
  };

  return (
    <div className="pt-space-3 border-t border-border/50 space-y-space-4">
      <div className="flex items-center justify-between gap-space-2">
        <p className="text-sm font-semibold">
          Passenger Details ({passengerIds.length}/6)
        </p>
        <Button
          type="button"
          variant="secondary"
          onClick={handleAddPassenger}
          disabled={passengerIds.length >= 6}
        >
          + Add Passenger
        </Button>
      </div>

      <div className="space-y-space-3">
        {passengerIds.map((id, index) => (
          <div
            key={id}
            className="grid grid-cols-1 sm:grid-cols-4 gap-space-3 items-end"
          >
            <Input
              label={`Passenger ${index + 1} Name`}
              placeholder="Full name"
            />
            <Input label="Age" type="number" placeholder="Age" />
            <div className="flex flex-col gap-1 w-full">
              <label className="text-[13px] font-semibold text-text-2 tracking-[0.04em] uppercase select-none">
                Gender
              </label>
              <select className="h-[44px] w-full px-space-3 bg-surface-1 text-text border border-border-strong rounded-sm text-sm focus:outline-none focus:border-action focus:ring-1 focus:ring-action">
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
              </select>
            </div>
            <div>
              {passengerIds.length > 1 && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => handleRemovePassenger(id)}
                >
                  Remove
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <Button type="button" variant="primary">
          Confirm Booking
        </Button>
      </div>
    </div>
  );
};
