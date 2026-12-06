import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface StationOption {
  code: string;
  name: string;
  city?: string;
}

export interface StationPickerProps {
  label?: string;
  stations: StationOption[];
  value?: string;
  onChange: (station: StationOption) => void;
  placeholder?: string;
  className?: string;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (idx === -1) return <>{text}</>;
  const end = idx + query.trim().length;
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-action font-semibold">{text.slice(idx, end)}</span>
      {text.slice(end)}
    </>
  );
}

export const StationPicker: React.FC<StationPickerProps> = ({
  label,
  stations,
  value,
  onChange,
  placeholder = 'Search station code or name',
  className,
}) => {
  const inputId = useId();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectedStation = useMemo(
    () => stations.find((s) => s.code === value),
    [stations, value]
  );

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedLabel = selectedStation ? `${selectedStation.name} (${selectedStation.code})` : '';
  const displayValue = isOpen ? query : selectedLabel || query;

  const filterTerm = useMemo(() => {
    if (!isOpen) return '';
    if (selectedLabel && query === selectedLabel) {
      return '';
    }
    return query.trim();
  }, [isOpen, query, selectedLabel]);

  const filtered = useMemo(() => {
    if (!filterTerm) return stations;
    const lower = filterTerm.toLowerCase();
    return stations.filter(
      (s) =>
        s.code.toLowerCase().includes(lower) ||
        s.name.toLowerCase().includes(lower) ||
        (s.city && s.city.toLowerCase().includes(lower))
    );
  }, [stations, filterTerm]);

  const clampedActiveIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const selectStation = (station: StationOption) => {
    onChange(station);
    setQuery(`${station.name} (${station.code})`);
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      setQuery(selectedLabel);
      setActiveIndex(0);
      setIsOpen(true);
      return;
    }

    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(filtered.length > 0 ? (clampedActiveIndex + 1) % filtered.length : 0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(
        filtered.length > 0 ? (clampedActiveIndex - 1 + filtered.length) % filtered.length : 0
      );
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(Math.max(0, filtered.length - 1));
    } else if (e.key === 'Enter') {
      if (filtered[clampedActiveIndex]) {
        e.preventDefault();
        selectStation(filtered[clampedActiveIndex]);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    }
  };

  const activeOptionId =
    isOpen && filtered[clampedActiveIndex]
      ? `${listboxId}-${filtered[clampedActiveIndex].code}`
      : undefined;

  return (
    <div ref={containerRef} className={twMerge(clsx('relative flex flex-col gap-1 w-full', className))}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-[13px] font-semibold text-text-2 tracking-[0.04em] uppercase select-none"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-autocomplete="list"
        aria-activedescendant={activeOptionId}
        value={displayValue}
        placeholder={placeholder}
        onFocus={() => {
          setQuery(selectedLabel);
          setActiveIndex(0);
          setIsOpen(true);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setActiveIndex(0);
          setIsOpen(true);
        }}
        onKeyDown={handleKeyDown}
        className="h-[44px] w-full px-space-3 bg-surface-1 text-text border border-border-strong rounded-sm text-sm transition-all duration-fast placeholder:text-text-3 focus:outline-none focus:border-action focus:ring-1 focus:ring-action"
      />

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute top-full left-0 right-0 mt-1 z-dropdown bg-surface-2 rounded-md shadow-float border border-border/70 py-1 max-h-60 overflow-y-auto transition-all duration-fast ease-depart"
        >
          {filtered.length === 0 ? (
            <li className="px-space-3 min-h-[36px] flex items-center text-xs text-text-3">
              No matching stations
            </li>
          ) : (
            filtered.map((station, idx) => {
              const isSelected = station.code === value;
              const isActive = idx === clampedActiveIndex;
              return (
                <li
                  key={station.code}
                  id={`${listboxId}-${station.code}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectStation(station);
                  }}
                  className={clsx(
                    'px-space-3 min-h-[36px] flex items-center justify-between gap-space-2 text-sm cursor-pointer transition-colors duration-fast',
                    isActive ? 'bg-surface-3 text-text' : 'text-text-2 hover:bg-surface-3/60',
                    isSelected && 'font-semibold'
                  )}
                >
                  <span className="truncate">
                    <HighlightMatch text={station.name} query={filterTerm} />
                  </span>
                  <span className="font-data text-xs text-text-3 shrink-0">
                    <HighlightMatch text={station.code} query={filterTerm} />
                  </span>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
};
