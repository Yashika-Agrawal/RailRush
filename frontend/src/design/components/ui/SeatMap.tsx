import React, { useRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export type BerthType = 'LB' | 'MB' | 'UB' | 'SL' | 'SU';
export type SeatStatus = 'available' | 'taken';

export interface SeatInfo {
  number: number;
  berth: BerthType;
  status: SeatStatus;
  fare?: string;
}

export interface SeatMapProps {
  coach: string;
  seats: SeatInfo[];
  selectedSeats: number[];
  onSelectionChange: (nextSelected: number[]) => void;
  maxSelection?: number;
  onMaxReached?: (max: number) => void;
  className?: string;
}

const BERTH_LABEL: Record<BerthType, string> = {
  LB: 'lower berth',
  MB: 'middle berth',
  UB: 'upper berth',
  SL: 'side lower berth',
  SU: 'side upper berth',
};

const TAKEN_PATTERN_STYLE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(-45deg, var(--color-surface-3), var(--color-surface-3) 4px, var(--color-surface-2) 4px, var(--color-surface-2) 8px)',
};

export const SeatMap: React.FC<SeatMapProps> = ({
  coach,
  seats,
  selectedSeats,
  onSelectionChange,
  maxSelection = 4,
  onMaxReached,
  className,
}) => {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const toggleSeat = (seat: SeatInfo) => {
    if (seat.status === 'taken') return;
    const isSelected = selectedSeats.includes(seat.number);
    if (isSelected) {
      onSelectionChange(selectedSeats.filter((n) => n !== seat.number));
      return;
    }
    if (selectedSeats.length >= maxSelection) {
      onMaxReached?.(maxSelection);
      return;
    }
    onSelectionChange([...selectedSeats, seat.number]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const cols = 4;
    let nextIndex: number | null = null;

    if (e.key === 'ArrowRight') nextIndex = Math.min(seats.length - 1, index + 1);
    else if (e.key === 'ArrowLeft') nextIndex = Math.max(0, index - 1);
    else if (e.key === 'ArrowDown') nextIndex = Math.min(seats.length - 1, index + cols);
    else if (e.key === 'ArrowUp') nextIndex = Math.max(0, index - cols);

    if (nextIndex !== null && nextIndex !== index) {
      e.preventDefault();
      buttonRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className={twMerge(clsx('space-y-space-4', className))}>
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-space-4 text-xs text-text-2">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-xs bg-surface-2 border border-border-strong" aria-hidden="true" />
          Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-xs bg-action border border-action" aria-hidden="true" />
          Selected ({selectedSeats.length}/{maxSelection})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-xs" style={TAKEN_PATTERN_STYLE} aria-hidden="true" />
          Taken
        </span>
      </div>

      {/* Coach Outline */}
      <div
        role="group"
        aria-label={`Coach ${coach} seat map`}
        className="inline-grid grid-cols-4 gap-space-2 p-space-4 bg-surface-1 border border-border rounded-md"
      >
        {seats.map((seat, idx) => {
          const isTaken = seat.status === 'taken';
          const isSelected = selectedSeats.includes(seat.number);
          const stateText = isTaken ? 'taken' : isSelected ? 'selected' : 'available';
          const ariaLabel = `Coach ${coach}, seat ${seat.number}, ${BERTH_LABEL[seat.berth]}, ${stateText}${seat.fare ? `, ${seat.fare}` : ''}`;

          return (
            <button
              key={seat.number}
              ref={(el) => {
                buttonRefs.current[idx] = el;
              }}
              type="button"
              disabled={isTaken}
              aria-pressed={!isTaken ? isSelected : undefined}
              aria-label={ariaLabel}
              title={`${seat.number} (${seat.berth})${seat.fare ? ` · ${seat.fare}` : ''}`}
              onClick={() => toggleSeat(seat)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              style={isTaken ? TAKEN_PATTERN_STYLE : undefined}
              className={clsx(
                'w-8 h-8 [@media(pointer:coarse)]:w-10 [@media(pointer:coarse)]:h-10 rounded-sm font-data text-[10px] leading-none',
                'flex flex-col items-center justify-center transition-transform duration-instant select-none',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
                isTaken && 'text-text-disabled cursor-not-allowed',
                !isTaken && !isSelected && 'bg-surface-2 border border-border-strong text-text hover:bg-surface-3',
                isSelected && 'bg-action text-on-action border border-action font-semibold scale-105'
              )}
            >
              <span>{seat.number}</span>
              <span className="text-[8px] opacity-80">{seat.berth}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
