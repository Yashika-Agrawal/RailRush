import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface TicketProps extends React.HTMLAttributes<HTMLDivElement> {
  fromCode: string;
  toCode: string;
  trainNumber: string;
  trainName?: string;
  coachSeat: string;
  travelClass: string;
  fare: string;
  pnr: string;
  departureTime?: string;
  label?: string;
}

export const Ticket: React.FC<TicketProps> = ({
  fromCode,
  toCode,
  trainNumber,
  trainName,
  coachSeat,
  travelClass,
  fare,
  pnr,
  departureTime,
  label = 'Boarding Pass',
  className,
  ...props
}) => {
  return (
    <article
      className={twMerge(
        clsx(
          'bg-ticket text-ticket-ink rounded-md shadow-float border border-ticket-ink/10 relative overflow-hidden max-w-md w-full',
          className
        )
      )}
      {...props}
    >
      {/* Main Ticket Body */}
      <div className="p-space-6 pb-space-4">
        <div className="flex justify-between items-start border-b border-ticket-ink/15 pb-space-4">
          <div>
            <span className="text-[11px] font-bold tracking-widest uppercase opacity-75">
              {label}
            </span>
            <div className="font-display font-bold text-2xl tracking-wide">
              {fromCode} ➔ {toCode}
            </div>
            {trainName && (
              <div className="text-xs opacity-75 font-body mt-0.5">{trainName}</div>
            )}
          </div>
          <div className="text-right">
            <span className="text-[11px] font-bold tracking-widest uppercase opacity-75">
              Train No.
            </span>
            <div className="font-data font-bold text-lg">{trainNumber}</div>
            {departureTime && (
              <div className="font-data text-xs opacity-75 mt-0.5">Dep {departureTime}</div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-space-4 pt-space-4 text-xs">
          <div>
            <span className="block opacity-60 uppercase text-[10px] font-semibold">
              Coach / Seat
            </span>
            <span className="font-data font-bold text-base">{coachSeat}</span>
          </div>
          <div>
            <span className="block opacity-60 uppercase text-[10px] font-semibold">
              Class
            </span>
            <span className="font-bold text-base">{travelClass}</span>
          </div>
          <div>
            <span className="block opacity-60 uppercase text-[10px] font-semibold">
              Fare
            </span>
            <span className="font-data font-bold text-base">{fare}</span>
          </div>
        </div>
      </div>

      {/* Perforation line with notched edges */}
      <div className="relative flex items-center" aria-hidden="true">
        <span className="w-4 h-4 rounded-full bg-bg -ml-2 shrink-0 border-r border-ticket-ink/10" />
        <div className="w-full border-t border-dashed border-ticket-ink/25" />
        <span className="w-4 h-4 rounded-full bg-bg -mr-2 shrink-0 border-l border-ticket-ink/10" />
      </div>

      {/* Stub with PNR in mono face */}
      <div className="px-space-6 py-space-3 flex items-center justify-between bg-ticket-ink/[0.04]">
        <span className="text-[11px] font-bold tracking-widest uppercase opacity-70">
          PNR
        </span>
        <span className="font-data font-semibold text-sm tracking-wider">{pnr}</span>
      </div>
    </article>
  );
};
