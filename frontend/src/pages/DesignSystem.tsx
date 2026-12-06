import React, { useState } from 'react';
import {
  Button,
  Card,
  Input,
  StatusPill,
  RouteTimeline,
  Ticket,
  Dialog,
  StationPicker,
  SeatMap,
  useToast,
  type StationOption,
  type SeatInfo,
} from '../design/components/ui';

const DEMO_STATIONS: StationOption[] = [
  { code: 'MMCT', name: 'Mumbai Central', city: 'Mumbai' },
  { code: 'NDLS', name: 'New Delhi', city: 'Delhi' },
  { code: 'BRC', name: 'Vadodara Junction', city: 'Vadodara' },
  { code: 'RTM', name: 'Ratlam Junction', city: 'Ratlam' },
  { code: 'KOTA', name: 'Kota Junction', city: 'Kota' },
  { code: 'HWH', name: 'Howrah Junction', city: 'Kolkata' },
  { code: 'MAS', name: 'MGR Chennai Central', city: 'Chennai' },
  { code: 'SBC', name: 'KSR Bengaluru', city: 'Bengaluru' },
];

const DEMO_SEATS: SeatInfo[] = [
  { number: 33, berth: 'LB', status: 'taken', fare: '₹2,485' },
  { number: 34, berth: 'LB', status: 'available', fare: '₹2,485' },
  { number: 35, berth: 'MB', status: 'available', fare: '₹2,485' },
  { number: 36, berth: 'UB', status: 'taken', fare: '₹2,485' },
  { number: 37, berth: 'LB', status: 'available', fare: '₹2,485' },
  { number: 38, berth: 'MB', status: 'available', fare: '₹2,485' },
  { number: 39, berth: 'SL', status: 'available', fare: '₹2,485' },
  { number: 40, berth: 'SU', status: 'taken', fare: '₹2,485' },
];

export const DesignSystem: React.FC = () => {
  const [btnLoading, setBtnLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedStation, setSelectedStation] = useState('MMCT');
  const [selectedSeats, setSelectedSeats] = useState<number[]>([34]);
  const { toast } = useToast();

  return (
    <div className="space-y-space-12">
      {/* Intro Banner */}
      <section className="space-y-space-2 max-w-[720px]">
        <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight">
          RailRush Design System
        </h1>
        <p className="text-text-2 text-base font-body">
          Core UI primitives, timetable conventions, and boarding pass surfaces for Night Service and Day Service.
        </p>
      </section>

      {/* Sleeper pattern tick divider */}
      <div className="tick-divider" />

      {/* Foundations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-8">
        {/* Component Primitives */}
        <Card className="space-y-space-6">
          <div className="border-b border-border/40 pb-space-3">
            <h2 className="font-display text-xl font-bold">Button &amp; Action Hierarchy</h2>
            <p className="text-xs text-text-3">Signal is action, Lantern is reserved confirm</p>
          </div>

          <div className="flex flex-wrap gap-space-3 items-center">
            <Button variant="primary">Signal Primary</Button>
            <Button
              variant="primary"
              loading={btnLoading}
              onClick={() => {
                setBtnLoading(true);
                setTimeout(() => setBtnLoading(false), 2000);
              }}
            >
              Route Loader Test
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="lantern">Confirm (Lantern)</Button>
          </div>

          <div className="space-y-space-4 pt-space-4 border-t border-border/40">
            <h3 className="text-sm font-semibold text-text-2">Status Indicators</h3>
            <div className="flex flex-wrap gap-space-2">
              <StatusPill status="live" label="Live Signal" />
              <StatusPill status="on-time" label="On Time" />
              <StatusPill status="delayed" label="Delayed 15m" />
              <StatusPill status="boarding" label="Boarding Plat. 4" />
              <StatusPill status="cancelled" label="Cancelled" />
            </div>
          </div>

          <div className="space-y-space-4 pt-space-4 border-t border-border/40">
            <h3 className="text-sm font-semibold text-text-2">Form Controls</h3>
            <Input
              label="Train Number or PNR"
              placeholder="e.g. 12951 or 2419823410"
              helperText="Plex Mono tabular font used for operational numbers"
              isDataMono
            />
          </div>
        </Card>

        {/* Timetable / Route Timeline Preview */}
        <Card className="space-y-space-6">
          <div className="border-b border-border/40 pb-space-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">
                12951 · Rajdhani Express
              </h2>
              <p className="text-xs text-text-3 font-data">MMCT ➔ NDLS · TATKAL QUOTA</p>
            </div>
            <StatusPill status="live" label="TRACKING" />
          </div>

          <RouteTimeline
            stops={[
              { code: 'MMCT', name: 'Mumbai Central', time: '17:00', passed: true, platform: 4 },
              { code: 'BRC', name: 'Vadodara Junction', time: '21:06', passed: true, haltMinutes: 10, platform: 2 },
              { code: 'RTM', name: 'Ratlam Junction', time: '00:28', dayOffset: 1, current: true, haltMinutes: 5, platform: 3 },
              { code: 'KOTA', name: 'Kota Junction', time: '03:15', dayOffset: 1, haltMinutes: 10, platform: 1 },
              { code: 'NDLS', name: 'New Delhi', time: '08:32', dayOffset: 2, platform: 16 },
            ]}
          />
        </Card>
      </div>

      {/* Interactive Controls: StationPicker, SeatMap, Dialog, Toast */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-space-8">
        <Card className="space-y-space-6">
          <div className="border-b border-border/40 pb-space-3">
            <h2 className="font-display text-xl font-bold">Station Picker &amp; Overlays</h2>
            <p className="text-xs text-text-3">Combobox filtering, native dialog, and live toasts</p>
          </div>

          <StationPicker
            label="Origin Station"
            stations={DEMO_STATIONS}
            value={selectedStation}
            onChange={(station) => {
              setSelectedStation(station.code);
              toast({
                variant: 'info',
                title: `Selected ${station.name}`,
                description: `Station code ${station.code} set as origin.`,
              });
            }}
          />

          <div className="flex flex-wrap gap-space-3 pt-space-2">
            <Button variant="secondary" onClick={() => setDialogOpen(true)}>
              Open Booking Dialog
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                toast({
                  variant: 'success',
                  title: 'Berth Confirmed',
                  description: 'Coach B2 · Seat 34 (Lower Berth) reserved.',
                })
              }
            >
              Success Toast
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                toast({
                  variant: 'error',
                  title: 'Tatkal Quota Full',
                  description: 'No lower berths left in Coach B2. Try 2A.',
                })
              }
            >
              Error Toast
            </Button>
          </div>

          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Confirm Tatkal Reservation"
            description="12951 · Mumbai Rajdhani Express · Coach B2"
          >
            <div className="space-y-space-4">
              <p className="text-sm text-text-2">
                Selected seats:{' '}
                <span className="font-data text-text font-semibold">
                  {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
                </span>
              </p>
              <div className="flex justify-end gap-space-3">
                <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="lantern"
                  onClick={() => {
                    setDialogOpen(false);
                    toast({
                      variant: 'success',
                      title: 'Reservation Submitted',
                      description: `PNR generated for seat(s) ${selectedSeats.join(', ')}.`,
                    });
                  }}
                >
                  Confirm Booking
                </Button>
              </div>
            </div>
          </Dialog>
        </Card>

        <Card className="space-y-space-6">
          <div className="border-b border-border/40 pb-space-3">
            <h2 className="font-display text-xl font-bold">Coach B2 · Seat Map</h2>
            <p className="text-xs text-text-3">Tatkal limit: up to 4 seats per booking</p>
          </div>

          <SeatMap
            coach="B2"
            seats={DEMO_SEATS}
            selectedSeats={selectedSeats}
            onSelectionChange={setSelectedSeats}
            maxSelection={4}
            onMaxReached={(max) =>
              toast({
                variant: 'warning',
                title: `Maximum ${max} seats`,
                description: 'Tatkal bookings allow up to 4 passengers per ticket.',
              })
            }
          />
        </Card>
      </div>

      {/* Ticket Object Surface Motif */}
      <section className="space-y-space-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Ticket Ivory</h2>
          <span className="text-xs text-text-3 font-data">Reserved for boarding objects</span>
        </div>

        <Ticket
          fromCode="MMCT"
          toCode="NDLS"
          trainNumber="12951"
          trainName="Mumbai Rajdhani Express"
          departureTime="17:00"
          coachSeat="B2 · 34 (LB)"
          travelClass="3A"
          fare="₹2,485"
          pnr="241-9823410"
        />
      </section>
    </div>
  );
};
