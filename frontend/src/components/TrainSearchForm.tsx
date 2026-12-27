import React, { useState } from 'react';
import { Button, Card, Input, StationPicker } from '../design/components/ui';
import type { SearchFormValues, Station } from '../types/train';

interface TrainSearchFormProps {
  stations: Station[];
  isLoading: boolean;
  onSearch: (values: SearchFormValues) => void;
}

export const TrainSearchForm: React.FC<TrainSearchFormProps> = ({
  stations,
  isLoading,
  onSearch,
}) => {
  const [values, setValues] = useState<SearchFormValues>({
    from: '',
    to: '',
    date: '',
    class: '3A',
  });
  const [errors, setErrors] = useState<SearchFormValues>({
    from: '',
    to: '',
    date: '',
    class: '',
  });

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleStationSelect = (field: 'from' | 'to', station: { code: string }) => {
    setValues((prev) => ({ ...prev, [field]: station.code }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (formValues: SearchFormValues): SearchFormValues => {
    const nextErrors: SearchFormValues = { from: '', to: '', date: '', class: '' };
    if (!formValues.from.trim()) nextErrors.from = 'Origin station is required';
    if (!formValues.to.trim()) nextErrors.to = 'Destination station is required';
    if (!formValues.date.trim()) nextErrors.date = 'Travel date is required';
    if (!formValues.class.trim()) nextErrors.class = 'Travel class is required';
    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    onSearch(values);
  };

  return (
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
            onChange={handleFieldChange}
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
              onChange={handleFieldChange}
              className="h-[44px] w-full px-space-3 bg-surface-1 text-text border border-border-strong rounded-sm text-sm transition-all duration-fast focus:outline-none focus:border-action focus:ring-1 focus:ring-action"
            >
              <option value="1A">All Classes</option>
              <option value="1A">1A · First AC</option>
              <option value="2A">2A · AC 2 Tier</option>
              <option value="3A">3A · AC 3 Tier</option>
              <option value="SL">SL · Sleeper</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-space-3 pt-space-2 border-t border-border/50">
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? 'Searching...' : 'Search Trains'}
          </Button>
        </div>
      </form>
    </Card>
  );
};
