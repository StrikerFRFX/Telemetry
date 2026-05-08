'use client';

import type { TelemetryFrame, ServerConnectionStatus } from '@telemetry/shared-types';
import { create } from 'zustand';

const HISTORY_LIMIT = 300;

export interface HistoryPoint {
  t: number;
  speed: number;
  throttle: number;
  brake: number;
  steering: number;
}

interface TelemetryState {
  latestFrame: TelemetryFrame | null;
  history: HistoryPoint[];
  connection: ServerConnectionStatus;
  demoMode: boolean;
  setConnection: (status: ServerConnectionStatus) => void;
  pushFrame: (frame: TelemetryFrame) => void;
}

export const useTelemetryStore = create<TelemetryState>((set) => ({
  latestFrame: null,
  history: [],
  connection: {
    connected: false,
    source: 'udp',
    udpListening: false
  },
  demoMode: false,
  setConnection: (connection) => set({ connection, demoMode: connection.source === 'demo' }),
  pushFrame: (frame) =>
    set((state) => {
      const point: HistoryPoint = {
        t: Date.now(),
        speed: frame.carTelemetry?.speedKph ?? state.latestFrame?.carTelemetry?.speedKph ?? 0,
        throttle: frame.carTelemetry?.throttle ?? state.latestFrame?.carTelemetry?.throttle ?? 0,
        brake: frame.carTelemetry?.brake ?? state.latestFrame?.carTelemetry?.brake ?? 0,
        steering: frame.carTelemetry?.steer ?? state.latestFrame?.carTelemetry?.steer ?? 0
      };

      const history = [...state.history, point].slice(-HISTORY_LIMIT);

      return {
        latestFrame: frame,
        history
      };
    })
}));
