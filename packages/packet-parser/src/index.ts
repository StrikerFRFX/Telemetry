import type {
  CarStatusData,
  CarTelemetryData,
  LapData,
  MotionData,
  ParsedPacket,
  TelemetryFrame
} from '@telemetry/shared-types';
import { parseFixedArray, readHeader } from '@telemetry/shared-utils';

const HEADER_SIZE = 29;
const CAR_COUNT = 22;
const FLOAT32_SIZE = 4;

const telemetryOffset = (carIndex: number): number => HEADER_SIZE + carIndex * 60;
const lapDataOffset = (carIndex: number): number => HEADER_SIZE + carIndex * 48;
const motionOffset = (carIndex: number): number => HEADER_SIZE + carIndex * 60;
const carStatusOffset = (carIndex: number): number => HEADER_SIZE + carIndex * 60;

const parseCarTelemetry = (buffer: Buffer, carIndex: number): CarTelemetryData => {
  const offset = telemetryOffset(carIndex);

  return {
    speedKph: buffer.readUInt16LE(offset),
    throttle: buffer.readFloatLE(offset + 2),
    steer: buffer.readFloatLE(offset + 6),
    brake: buffer.readFloatLE(offset + 10),
    clutch: buffer.readUInt8(offset + 14),
    gear: buffer.readInt8(offset + 15),
    rpm: buffer.readUInt16LE(offset + 16),
    drs: buffer.readUInt8(offset + 18) === 1,
    revLightsPercent: buffer.readUInt8(offset + 19)
  };
};

const parseLapData = (buffer: Buffer, carIndex: number): LapData => {
  const offset = lapDataOffset(carIndex);

  return {
    currentLapTimeMs: Math.round(buffer.readFloatLE(offset) * 1000),
    lapDistance: buffer.readFloatLE(offset + 4),
    totalDistance: buffer.readFloatLE(offset + 8),
    lapDeltaToCarInFrontMs: Math.round(buffer.readInt16LE(offset + 12)),
    sector: buffer.readUInt8(offset + 40)
  };
};

const parseCarStatus = (buffer: Buffer, carIndex: number): CarStatusData => {
  const offset = carStatusOffset(carIndex);

  return {
    fuelInTank: buffer.readFloatLE(offset + 32),
    fuelRemainingLaps: buffer.readFloatLE(offset + 36),
    ersStoreEnergy: buffer.readFloatLE(offset + 44),
    ersDeployMode: buffer.readUInt8(offset + 48),
    actualTyreCompound: buffer.readUInt8(offset + 49),
    visualTyreCompound: buffer.readUInt8(offset + 50),
    tyresWear: parseFixedArray((index) => buffer.readUInt8(offset + 12 + index), 4) as [
      number,
      number,
      number,
      number
    ],
    tyresInnerTemperature: parseFixedArray(
      (index) => buffer.readUInt8(offset + 16 + index),
      4
    ) as [number, number, number, number],
    tyresSurfaceTemperature: parseFixedArray(
      (index) => buffer.readUInt8(offset + 20 + index),
      4
    ) as [number, number, number, number],
    brakesTemperature: parseFixedArray(
      (index) => buffer.readUInt16LE(offset + 24 + index * 2),
      4
    ) as [number, number, number, number],
    drsAllowed: buffer.readUInt8(offset + 52) === 1
  };
};

const parseMotion = (buffer: Buffer, carIndex: number): MotionData => {
  const offset = motionOffset(carIndex);

  return {
    worldPositionX: buffer.readFloatLE(offset),
    worldPositionY: buffer.readFloatLE(offset + FLOAT32_SIZE),
    worldPositionZ: buffer.readFloatLE(offset + FLOAT32_SIZE * 2),
    worldVelocityX: buffer.readFloatLE(offset + 24),
    worldVelocityY: buffer.readFloatLE(offset + 28),
    worldVelocityZ: buffer.readFloatLE(offset + 32),
    gForceLateral: buffer.readFloatLE(offset + 48),
    gForceLongitudinal: buffer.readFloatLE(offset + 52),
    gForceVertical: buffer.readFloatLE(offset + 56)
  };
};

const packetTypeById: Record<number, ParsedPacket['packetType']> = {
  0: 'motion',
  2: 'lapData',
  6: 'carTelemetry',
  7: 'carStatus'
};

const minPacketSizeByType: Record<ParsedPacket['packetType'], number> = {
  motion: HEADER_SIZE + CAR_COUNT * 60,
  lapData: HEADER_SIZE + CAR_COUNT * 48,
  carTelemetry: HEADER_SIZE + CAR_COUNT * 60,
  carStatus: HEADER_SIZE + CAR_COUNT * 60,
  unknown: HEADER_SIZE
};

export const parseTelemetryPacket = (buffer: Buffer): ParsedPacket | null => {
  if (buffer.length < HEADER_SIZE) {
    return null;
  }

  const header = readHeader(buffer);
  const packetType = packetTypeById[header.packetId] ?? 'unknown';
  if (buffer.length < minPacketSizeByType[packetType]) {
    return null;
  }
  const carIndex = Math.min(Math.max(header.playerCarIndex, 0), CAR_COUNT - 1);

  switch (packetType) {
    case 'carTelemetry':
      return {
        header,
        packetType,
        payload: parseCarTelemetry(buffer, carIndex)
      };
    case 'lapData':
      return {
        header,
        packetType,
        payload: parseLapData(buffer, carIndex)
      };
    case 'carStatus':
      return {
        header,
        packetType,
        payload: parseCarStatus(buffer, carIndex)
      };
    case 'motion':
      return {
        header,
        packetType,
        payload: parseMotion(buffer, carIndex)
      };
    default:
      return {
        header,
        packetType: 'unknown',
        payload: null
      };
  }
};

export const mergeFrame = (
  currentFrame: TelemetryFrame | null,
  packet: ParsedPacket,
  source: 'udp' | 'demo',
  timestamp: string
): TelemetryFrame => {
  const baseFrame: TelemetryFrame = currentFrame ?? {
    session: {
      sessionUid: packet.header.sessionUID.toString(),
      frameIdentifier: packet.header.frameIdentifier,
      sessionTime: packet.header.sessionTime,
      source,
      timestamp
    }
  };

  const session = {
    sessionUid: packet.header.sessionUID.toString(),
    frameIdentifier: packet.header.frameIdentifier,
    sessionTime: packet.header.sessionTime,
    source,
    timestamp
  };

  if (packet.packetType === 'carTelemetry') {
    return {
      ...baseFrame,
      session,
      carTelemetry: packet.payload as CarTelemetryData
    };
  }

  if (packet.packetType === 'lapData') {
    return {
      ...baseFrame,
      session,
      lapData: packet.payload as LapData
    };
  }

  if (packet.packetType === 'carStatus') {
    return {
      ...baseFrame,
      session,
      carStatus: packet.payload as CarStatusData
    };
  }

  if (packet.packetType === 'motion') {
    return {
      ...baseFrame,
      session,
      motion: packet.payload as MotionData
    };
  }

  return {
    ...baseFrame,
    session
  };
};
