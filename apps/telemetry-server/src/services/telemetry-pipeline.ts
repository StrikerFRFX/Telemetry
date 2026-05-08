import { EventEmitter } from 'node:events';
import type { TelemetryFrame } from '@telemetry/shared-types';
import { mergeFrame, parseTelemetryPacket } from '@telemetry/packet-parser';
import { nowIso } from '@telemetry/shared-utils';

export class TelemetryPipeline extends EventEmitter {
  private frame: TelemetryFrame | null = null;

  processPacket(buffer: Buffer, source: 'udp' | 'demo' = 'udp'): TelemetryFrame | null {
    const parsed = parseTelemetryPacket(buffer);

    if (!parsed || parsed.packetType === 'unknown') {
      return null;
    }

    this.frame = mergeFrame(this.frame, parsed, source, nowIso());
    this.emit('frame', this.frame);

    return this.frame;
  }

  processFrame(frame: TelemetryFrame): TelemetryFrame {
    this.frame = frame;
    this.emit('frame', frame);
    return frame;
  }
}
