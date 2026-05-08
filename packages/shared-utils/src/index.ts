import type { PacketHeader } from '@telemetry/shared-types';

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export const readHeader = (buffer: Buffer): PacketHeader => ({
  packetFormat: buffer.readUInt16LE(0),
  gameMajorVersion: buffer.readUInt8(2),
  gameMinorVersion: buffer.readUInt8(3),
  packetVersion: buffer.readUInt8(4),
  packetId: buffer.readUInt8(5),
  sessionUID: buffer.readBigUInt64LE(6),
  sessionTime: buffer.readFloatLE(14),
  frameIdentifier: buffer.readUInt32LE(18),
  overallFrameIdentifier: buffer.readUInt32LE(22),
  playerCarIndex: buffer.readUInt8(26),
  secondaryPlayerCarIndex: buffer.readUInt8(27)
});

export const parseFixedArray = <T>(
  parser: (index: number) => T,
  length: number
): T[] => Array.from({ length }, (_, index) => parser(index));

export const nowIso = (): string => new Date().toISOString();
