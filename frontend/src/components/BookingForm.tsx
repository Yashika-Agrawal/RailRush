import React, { useState } from 'react';
import { Button, Input } from '../design/components/ui';
import type { TrainResult } from '../types/train';

interface BookingFormProps {
  train: TrainResult;
  from: string;
  to: string;
  journeyDate: string;
  travelClass: string;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  train,
  from,
  to,
  journeyDate,
  travelClass,
}) => {
  const [nextId, setNextId] = useState(2);
  const [passengers, setPassengers] = useState([
  { id: 1, name: '', age: '', gender: 'M' },
]);

  const handleAddPassenger = () => {
    if (passengers.length >= 6) return;
    setPassengers((prev)=>[...prev, {id:nextId, name:'',age:'',gender:'M'} ])
    setNextId((prev) => prev + 1);
  };

  const handleRemovePassenger = (id: number) => {
    if (passengers.length <= 1) return;
    setPassengers((prev) => prev.filter((p) => p.id !== id));
  };

  const handlePassengerChange = (
  id: number,
  field: 'name' | 'age' | 'gender',
  value: string
) => {
    setPassengers((prev) =>
  prev.map((passenger) =>
    passenger.id === id ? { ...passenger, [field]: value } : passenger
  )
);
  }
  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const request = {
      trainCode: train.code,
      from,
      to,
      journeyDate,
      travelClass,
    };
    console.log(request);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="pt-space-3 border-t border-border/50 space-y-space-4">
        <div className="flex items-center justify-between gap-space-2">
          <p className="text-sm font-semibold">
            Passenger Details ({passengers.length}/6)
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={handleAddPassenger}
            disabled={passengers.length >= 6}
          >
            + Add Passenger
          </Button>
        </div>

        <div className="space-y-space-3">
          {passengers.map((p, index) => (
            <div
              key={p.id}
              className="grid grid-cols-1 sm:grid-cols-4 gap-space-3 items-end"
            >
              <Input
                label={`Passenger ${index + 1} Name`}
                placeholder="Full name"
                value={p.name}
                onChange={(e) => handlePassengerChange(p.id, 'name', e.target.value)}
              />
              <Input
                label="Age"
                type="number"
                placeholder="Age"
                value={p.age}
                onChange={(e) => handlePassengerChange(p.id, 'age', e.target.value)}
              />
              <div className="flex flex-col gap-1 w-full">
                <label className="text-[13px] font-semibold text-text-2 tracking-[0.04em] uppercase select-none">
                  Gender
                </label>
                <select
                  value={p.gender}
                  onChange={(e) => handlePassengerChange(p.id, 'gender', e.target.value)}
                  className="h-[44px] w-full px-space-3 bg-surface-1 text-text border border-border-strong rounded-sm text-sm focus:outline-none focus:border-action focus:ring-1 focus:ring-action"
                >
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                  <option value="O">Other</option>
                </select>
              </div>
              <div>
                {passengers.length > 1 && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleRemovePassenger(p.id)}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="primary">
            Confirm Booking
          </Button>
        </div>
      </div>
    </form>
  );
};
