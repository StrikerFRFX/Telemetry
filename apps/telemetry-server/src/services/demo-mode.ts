import type { TelemetryFrame } from '@telemetry/shared-types';

let demoFrame = 0;

export const createDemoFrame = (): TelemetryFrame => {
  demoFrame += 1;

  const throttle = (Math.sin(demoFrame / 15) + 1) / 2;
  const brake = Math.max(0, Math.sin(demoFrame / 40 - 1.3));
  const speed = Math.round(70 + throttle * 260 - brake * 90);
  const gear = Math.max(1, Math.min(8, Math.floor(speed / 40)));
  const rpm = Math.min(12500, 4500 + speed * 22);

  return {
    session: {
      sessionUid: 'demo-session',
      frameIdentifier: demoFrame,
      sessionTime: demoFrame / 5,
      source: 'demo',
      timestamp: new Date().toISOString()
    },
    carTelemetry: {
      speedKph: speed,
      throttle,
      brake,
      steer: Math.sin(demoFrame / 20) * 0.95,
      clutch: 0,
      gear,
      rpm,
      drs: speed > 220,
      revLightsPercent: Math.round((rpm / 12500) * 100)
    },
    lapData: {
      currentLapTimeMs: ((demoFrame * 200) % 95_000) + 20_000,
      sector: Math.floor(((demoFrame * 0.2) % 3) + 1),
      lapDeltaToCarInFrontMs: Math.round(Math.sin(demoFrame / 30) * 250),
      lapDistance: (demoFrame * 12) % 5500,
      totalDistance: demoFrame * 12
    },
    carStatus: {
      fuelInTank: Math.max(0, 35 - demoFrame * 0.002),
      fuelRemainingLaps: Math.max(0, 12 - demoFrame * 0.0004),
      ersStoreEnergy: Math.max(0, 4_000_000 - demoFrame * 1200),
      ersDeployMode: 2,
      actualTyreCompound: 16,
      visualTyreCompound: 16,
      tyresWear: [
        Math.min(100, 8 + Math.floor(demoFrame / 130)),
        Math.min(100, 8 + Math.floor(demoFrame / 130)),
        Math.min(100, 7 + Math.floor(demoFrame / 120)),
        Math.min(100, 7 + Math.floor(demoFrame / 120))
      ],
      tyresInnerTemperature: [96, 94, 101, 99],
      tyresSurfaceTemperature: [90, 89, 93, 92],
      brakesTemperature: [540, 530, 560, 550],
      drsAllowed: true
    },
    motion: {
      worldPositionX: Math.cos(demoFrame / 75) * 3000,
      worldPositionY: 5,
      worldPositionZ: Math.sin(demoFrame / 75) * 3000,
      worldVelocityX: speed / 3.6,
      worldVelocityY: 0,
      worldVelocityZ: speed / 4.5,
      gForceLateral: Math.sin(demoFrame / 20) * 2,
      gForceLongitudinal: throttle * 2.8 - brake * 3,
      gForceVertical: 1.05
    }
  };
};
