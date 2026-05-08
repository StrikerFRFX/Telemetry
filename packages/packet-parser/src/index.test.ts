import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeFrame, parseTelemetryPacket } from './index.js';

const createHeader = (packetId: number): Buffer => {
  const buffer = Buffer.alloc(29);
  buffer.writeUInt16LE(2025, 0);
  buffer.writeUInt8(1, 2);
  buffer.writeUInt8(0, 3);
  buffer.writeUInt8(1, 4);
  buffer.writeUInt8(packetId, 5);
  buffer.writeBigUInt64LE(BigInt(123456), 6);
  buffer.writeFloatLE(12.5, 14);
  buffer.writeUInt32LE(99, 18);
  buffer.writeUInt32LE(100, 22);
  buffer.writeUInt8(0, 26);
  buffer.writeUInt8(255, 27);
  return buffer;
};

test('parses car telemetry packets for player car', () => {
  const buffer = Buffer.alloc(29 + 60 * 22);
  createHeader(6).copy(buffer);
  buffer.writeUInt16LE(305, 29);
  buffer.writeFloatLE(0.9, 31);
  buffer.writeFloatLE(-0.1, 35);
  buffer.writeFloatLE(0.2, 39);
  buffer.writeUInt8(2, 44);
  buffer.writeInt8(8, 45);
  buffer.writeUInt16LE(11700, 46);
  buffer.writeUInt8(1, 47);
  buffer.writeUInt8(84, 48);

  const parsed = parseTelemetryPacket(buffer);
  assert.ok(parsed);
  assert.equal(parsed.packetType, 'carTelemetry');

  const frame = mergeFrame(null, parsed, 'udp', new Date(0).toISOString());
  assert.equal(frame.carTelemetry?.speedKph, 305);
  assert.equal(frame.carTelemetry?.drs, true);
  assert.equal(frame.session.sessionUid, '123456');
});
