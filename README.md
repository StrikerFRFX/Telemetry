# Telemetry

Real-time telemetry and racing analysis foundation for EA SPORTS F1 25.

## Monorepo layout

- `apps/dashboard` — Next.js App Router live telemetry dashboard
- `apps/telemetry-server` — UDP ingest + packet parsing + Socket.IO broadcast + recording
- `packages/shared-types` — typed telemetry contracts
- `packages/packet-parser` — binary packet decoding into normalized telemetry models
- `packages/shared-utils` — parser/utility helpers
- `recordings` — local session JSONL recordings
- `docs` — architecture and setup docs

## Quick start

1. Install dependencies

```bash
pnpm install
```

2. Copy env file

```bash
cp .env.example .env
```

3. Run full stack

```bash
pnpm dev
```

- Dashboard: `http://localhost:3000`
- Telemetry server: `http://localhost:3001`

## Scripts

- `pnpm dev` — run dashboard + telemetry server
- `pnpm build` — type/build checks across workspace
- `pnpm lint` — lint workspace
- `pnpm test` — run tests

## F1 25 telemetry configuration

In game:

**Settings → Telemetry Settings**

Set:

- UDP Telemetry = On
- UDP Format = 2025
- IP = your local machine IP (server host)
- Port = `20777` (or your configured `TELEMETRY_UDP_PORT`)

## Demo mode

Set `DEMO_MODE=true` in `.env` to emit synthetic telemetry when no game UDP packets are available.

UI clearly marks telemetry source as **DEMO MODE**.

## Recording format

When telemetry starts, the server opens a new session automatically and records each normalized frame to:

- `recordings/<session-id>.jsonl`

Each line is a timestamped `TelemetryFrame` JSON object for replay/analysis later.

## Architecture docs

- `docs/architecture.md`
- `docs/packet-parser.md`
