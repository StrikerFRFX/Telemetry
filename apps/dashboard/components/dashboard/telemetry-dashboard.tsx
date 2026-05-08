'use client';

import { useEffect, useMemo } from 'react';
import type { TelemetryFrame, ServerConnectionStatus } from '@telemetry/shared-types';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { Card } from '@/components/ui/card';
import { getSocket } from '@/lib/socket';
import { useTelemetryStore } from '@/lib/telemetry-store';

const TireTile = ({ label, wear, temp }: { label: string; wear: number; temp: number }) => (
  <div className="rounded-lg border border-zinc-700 bg-zinc-900/70 p-2 text-xs">
    <p className="text-zinc-400">{label}</p>
    <p className="font-semibold">Wear {wear}%</p>
    <p className="text-zinc-300">{temp}°C</p>
  </div>
);

const TelemetryGraph = ({
  label,
  dataKey,
  stroke,
  domain
}: {
  label: string;
  dataKey: 'speed' | 'throttle' | 'brake' | 'steering';
  stroke: string;
  domain?: [number, number];
}) => {
  const history = useTelemetryStore((state) => state.history);

  const data = useMemo(() => {
    const threshold = Date.now() - 20_000;
    return history.filter((point) => point.t >= threshold);
  }, [history]);

  return (
    <Card className="h-48 p-3">
      <p className="mb-2 text-xs uppercase tracking-wide text-zinc-400">{label}</p>
      <ResponsiveContainer width="100%" height="90%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`g-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.75} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0.08} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#2A2D33" />
          <XAxis dataKey="t" hide />
          <YAxis domain={domain} stroke="#6B7280" width={24} />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={stroke}
            fill={`url(#g-${dataKey})`}
            strokeWidth={2}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
};

export const TelemetryDashboard = () => {
  const latest = useTelemetryStore((state) => state.latestFrame);
  const connection = useTelemetryStore((state) => state.connection);
  const demoMode = useTelemetryStore((state) => state.demoMode);
  const setConnection = useTelemetryStore((state) => state.setConnection);
  const pushFrame = useTelemetryStore((state) => state.pushFrame);

  useEffect(() => {
    const socket = getSocket();

    socket.on('telemetry:update', (frame: TelemetryFrame) => {
      pushFrame(frame);
    });

    socket.on('connection:status', (status: ServerConnectionStatus) => {
      setConnection(status);
    });

    socket.on('connect', () => {
      setConnection({ connected: true, source: demoMode ? 'demo' : 'udp', udpListening: true });
    });

    socket.on('disconnect', () => {
      setConnection({ connected: false, source: demoMode ? 'demo' : 'udp', udpListening: true });
    });

    return () => {
      socket.removeAllListeners('telemetry:update');
      socket.removeAllListeners('connection:status');
      socket.removeAllListeners('connect');
      socket.removeAllListeners('disconnect');
    };
  }, [demoMode, pushFrame, setConnection]);

  const telemetry = latest?.carTelemetry;
  const status = latest?.carStatus;
  const lap = latest?.lapData;
  const motion = latest?.motion;

  return (
    <main className="min-h-screen bg-telemetry-bg px-4 py-4 lg:px-8">
      <section className="mb-4 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <Card className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-zinc-400">Session Status</p>
              <p className="text-xl font-semibold">
                {connection.connected ? 'Live Telemetry' : 'Waiting for Telemetry'}
              </p>
              <p className="text-xs text-zinc-400">
                Source: {connection.source.toUpperCase()} {demoMode ? '• DEMO MODE' : ''}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-zinc-400">Session Time</p>
              <p className="text-2xl font-bold tabular-nums">
                {latest?.session.sessionTime?.toFixed(1) ?? '0.0'}s
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <p className="text-xs uppercase tracking-widest text-zinc-400">Connection</p>
          <p className={`mt-2 text-lg font-semibold ${connection.connected ? 'text-emerald-400' : 'text-red-400'}`}>
            {connection.connected ? 'Connected' : 'Disconnected'}
          </p>
          <p className="text-sm text-zinc-400">WebSocket streaming active</p>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-5 p-4">
          <p className="mb-3 text-xs uppercase tracking-wide text-zinc-400">Main Telemetry</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-zinc-400">Speed</p>
              <p className="text-5xl font-bold text-telemetry-warning">{telemetry?.speedKph ?? 0}</p>
              <p className="text-xs text-zinc-500">km/h</p>
            </div>
            <div>
              <p className="text-xs text-zinc-400">Gear</p>
              <p className="text-5xl font-bold">{telemetry?.gear ?? 0}</p>
              <p className="text-xs text-zinc-500">RPM {telemetry?.rpm ?? 0}</p>
            </div>
            <div className="col-span-2 space-y-2">
              <div>
                <p className="mb-1 text-xs text-zinc-400">Throttle</p>
                <div className="h-3 rounded bg-zinc-800">
                  <div
                    className="h-3 rounded bg-emerald-400 transition-all"
                    style={{ width: `${Math.round((telemetry?.throttle ?? 0) * 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <p className="mb-1 text-xs text-zinc-400">Brake</p>
                <div className="h-3 rounded bg-zinc-800">
                  <div
                    className="h-3 rounded bg-telemetry-accent transition-all"
                    style={{ width: `${Math.round((telemetry?.brake ?? 0) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-3 p-4">
          <p className="mb-3 text-xs uppercase tracking-wide text-zinc-400">Tires</p>
          <div className="grid grid-cols-2 gap-2">
            <TireTile
              label="Front Left"
              wear={status?.tyresWear[0] ?? 0}
              temp={status?.tyresSurfaceTemperature[0] ?? 0}
            />
            <TireTile
              label="Front Right"
              wear={status?.tyresWear[1] ?? 0}
              temp={status?.tyresSurfaceTemperature[1] ?? 0}
            />
            <TireTile
              label="Rear Left"
              wear={status?.tyresWear[2] ?? 0}
              temp={status?.tyresSurfaceTemperature[2] ?? 0}
            />
            <TireTile
              label="Rear Right"
              wear={status?.tyresWear[3] ?? 0}
              temp={status?.tyresSurfaceTemperature[3] ?? 0}
            />
          </div>
        </Card>

        <Card className="xl:col-span-4 p-4">
          <p className="mb-3 text-xs uppercase tracking-wide text-zinc-400">ERS / Fuel</p>
          <div className="space-y-2 text-sm">
            <p>ERS: {Math.round(((status?.ersStoreEnergy ?? 0) / 4_000_000) * 100)}%</p>
            <p>ERS Deploy Mode: {status?.ersDeployMode ?? 0}</p>
            <p>Fuel Remaining: {(status?.fuelInTank ?? 0).toFixed(2)} kg</p>
            <p>Fuel Laps: {(status?.fuelRemainingLaps ?? 0).toFixed(2)} laps</p>
            <p>DRS Allowed: {status?.drsAllowed ? 'Yes' : 'No'}</p>
          </div>
          <p className="mt-4 text-xs uppercase tracking-wide text-zinc-400">Lap Timing</p>
          <div className="mt-2 space-y-1 text-sm">
            <p>Current Lap: {((lap?.currentLapTimeMs ?? 0) / 1000).toFixed(3)}s</p>
            <p>Sector: {lap?.sector ?? 0}</p>
            <p>Delta: {(lap?.lapDeltaToCarInFrontMs ?? 0).toFixed(0)}ms</p>
            <p>Lap Distance: {(lap?.lapDistance ?? 0).toFixed(0)}m</p>
            <p>Total Distance: {(lap?.totalDistance ?? 0).toFixed(0)}m</p>
            <p>PB Comparison: Placeholder</p>
          </div>
          <p className="mt-4 text-xs text-zinc-500">
            Track map placeholder • X {motion?.worldPositionX.toFixed(0) ?? 0} / Z{' '}
            {motion?.worldPositionZ.toFixed(0) ?? 0}
          </p>
        </Card>
      </section>

      <section className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <TelemetryGraph label="Speed Trace" dataKey="speed" stroke="#FFC857" domain={[0, 380]} />
        <TelemetryGraph
          label="Throttle Trace"
          dataKey="throttle"
          stroke="#10B981"
          domain={[0, 1]}
        />
        <TelemetryGraph label="Brake Trace" dataKey="brake" stroke="#FF3B30" domain={[0, 1]} />
        <TelemetryGraph
          label="Steering Trace"
          dataKey="steering"
          stroke="#60A5FA"
          domain={[-1, 1]}
        />
      </section>
    </main>
  );
};
