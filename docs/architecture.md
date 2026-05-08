# Telemetry architecture (V1)

Pipeline:

`F1 25 UDP -> telemetry-server transport (dgram) -> packet-parser package -> normalized TelemetryFrame -> Socket.IO -> dashboard Zustand store`

Design rules applied:

- packet parsing isolated in `packages/packet-parser`
- shared contracts isolated in `packages/shared-types`
- frontend receives normalized objects (never raw packet arrays)
- transport and parser are separated for future game adapters
- session recording handled as a dedicated service

Socket events:

- `telemetry:update` — latest normalized frame
- `session:start` — recording created
- `session:end` — recording closed
- `connection:status` — realtime stream status
