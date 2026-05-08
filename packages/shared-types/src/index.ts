export type SupportedPacketId = 0 | 2 | 6 | 7;

export interface PacketHeader {
  packetFormat: number;
  gameMajorVersion: number;
  gameMinorVersion: number;
  packetVersion: number;
  packetId: number;
  sessionUID: bigint;
  sessionTime: number;
  frameIdentifier: number;
  overallFrameIdentifier: number;
  playerCarIndex: number;
  secondaryPlayerCarIndex: number;
}

export interface CarTelemetryData {
  speedKph: number;
  throttle: number;
  brake: number;
  steer: number;
  clutch: number;
  gear: number;
  rpm: number;
  drs: boolean;
  revLightsPercent: number;
}

export interface LapData {
  currentLapTimeMs: number;
  sector: number;
  lapDeltaToCarInFrontMs: number;
  lapDistance: number;
  totalDistance: number;
}

export interface CarStatusData {
  fuelInTank: number;
  fuelRemainingLaps: number;
  ersStoreEnergy: number;
  ersDeployMode: number;
  actualTyreCompound: number;
  visualTyreCompound: number;
  tyresWear: [number, number, number, number];
  tyresInnerTemperature: [number, number, number, number];
  tyresSurfaceTemperature: [number, number, number, number];
  brakesTemperature: [number, number, number, number];
  drsAllowed: boolean;
}

export interface MotionData {
  worldPositionX: number;
  worldPositionY: number;
  worldPositionZ: number;
  worldVelocityX: number;
  worldVelocityY: number;
  worldVelocityZ: number;
  gForceLateral: number;
  gForceLongitudinal: number;
  gForceVertical: number;
}

export interface SessionData {
  sessionUid: string;
  frameIdentifier: number;
  sessionTime: number;
  source: 'udp' | 'demo';
  timestamp: string;
}

export interface TelemetryFrame {
  session: SessionData;
  carTelemetry?: CarTelemetryData;
  lapData?: LapData;
  carStatus?: CarStatusData;
  motion?: MotionData;
}

export interface ParsedPacket<TPayload = unknown> {
  header: PacketHeader;
  packetType: 'motion' | 'lapData' | 'carTelemetry' | 'carStatus' | 'unknown';
  payload: TPayload;
}

export interface ServerConnectionStatus {
  connected: boolean;
  source: 'udp' | 'demo';
  udpListening: boolean;
}
