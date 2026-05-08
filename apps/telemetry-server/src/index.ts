import { createServer } from 'node:http';
import { config } from './config.js';
import express, { type Request, type Response } from 'express';
import { Server } from 'socket.io';
import { createDemoFrame } from './services/demo-mode.js';
import { SessionRecorder } from './services/session-recorder.js';
import { TelemetryPipeline } from './services/telemetry-pipeline.js';
import { createUdpServer } from './transport/udp-server.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*'
  }
});

const pipeline = new TelemetryPipeline();
const recorder = new SessionRecorder();
let currentSessionId: string | null = null;
let lastFrameAt = Date.now();

const startSessionIfNeeded = (sessionUid: string): void => {
  if (!currentSessionId) {
    currentSessionId = `${sessionUid}-${Date.now()}`;
    const recordingPath = recorder.beginSession(currentSessionId);
    io.emit('session:start', {
      sessionId: currentSessionId,
      recordingPath
    });
  }
};

const endSessionIfOpen = (): void => {
  if (!currentSessionId) {
    return;
  }

  const recordingPath = recorder.endSession();
  io.emit('session:end', {
    sessionId: currentSessionId,
    recordingPath
  });
  currentSessionId = null;
};

pipeline.on('frame', (frame) => {
  startSessionIfNeeded(frame.session.sessionUid);
  recorder.append(frame);
  lastFrameAt = Date.now();

  io.emit('telemetry:update', frame);
  io.emit('connection:status', {
    connected: true,
    source: frame.session.source,
    udpListening: true
  });
});

const udpServer = createUdpServer(config.TELEMETRY_UDP_HOST, config.TELEMETRY_UDP_PORT, (message) => {
  pipeline.processPacket(message, 'udp');
});

if (config.DEMO_MODE) {
  setInterval(() => {
    const frame = createDemoFrame();
    pipeline.processFrame(frame);
  }, 200);
}

setInterval(() => {
  if (Date.now() - lastFrameAt > config.SESSION_IDLE_TIMEOUT_MS) {
    endSessionIfOpen();
    io.emit('connection:status', {
      connected: false,
      source: config.DEMO_MODE ? 'demo' : 'udp',
      udpListening: true
    });
  }
}, 1000);

io.on('connection', (socket) => {
  socket.emit('connection:status', {
    connected: Date.now() - lastFrameAt <= config.SESSION_IDLE_TIMEOUT_MS,
    source: config.DEMO_MODE ? 'demo' : 'udp',
    udpListening: true
  });
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true, demoMode: config.DEMO_MODE, udpPort: config.TELEMETRY_UDP_PORT });
});

httpServer.listen(config.SOCKET_PORT, () => {
  console.log(`Telemetry server listening on ${config.SOCKET_PORT}`);
  console.log(`UDP listening on ${config.TELEMETRY_UDP_HOST}:${config.TELEMETRY_UDP_PORT}`);
});

process.on('SIGINT', () => {
  endSessionIfOpen();
  udpServer.close();
  io.close();
  httpServer.close(() => process.exit(0));
});
