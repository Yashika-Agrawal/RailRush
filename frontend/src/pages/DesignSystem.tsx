import React, { useState } from 'react';
import {
  Button,
  Card,
  Input,
  StatusPill,
  RouteTimeline,
  Ticket,
} from '../design/components/ui';

export const DesignSystem: React.FC = () => {
  const [btnLoading, setBtnLoading] = useState(false);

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
