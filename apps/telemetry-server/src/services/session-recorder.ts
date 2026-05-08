import fs from 'node:fs';
import path from 'node:path';
import type { TelemetryFrame } from '@telemetry/shared-types';

export class SessionRecorder {
  private sessionFilePath: string | null = null;

  public beginSession(sessionId: string): string {
    const recordingsDir = path.resolve(process.cwd(), '../../recordings');
    fs.mkdirSync(recordingsDir, { recursive: true });

    this.sessionFilePath = path.join(recordingsDir, `${sessionId}.jsonl`);
    fs.writeFileSync(this.sessionFilePath, '');

    return this.sessionFilePath;
  }

  public append(frame: TelemetryFrame): void {
    if (!this.sessionFilePath) {
      return;
    }

    fs.appendFileSync(this.sessionFilePath, `${JSON.stringify(frame)}\n`, 'utf8');
  }

  public endSession(): string | null {
    const endedFilePath = this.sessionFilePath;
    this.sessionFilePath = null;
    return endedFilePath;
  }
}
