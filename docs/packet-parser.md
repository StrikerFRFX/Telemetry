# Packet parser notes

Supported packet groups in V1:

- Motion (`packetId=0`)
- Lap Data (`packetId=2`)
- Car Telemetry (`packetId=6`)
- Car Status (`packetId=7`)

Header decoding includes:

- packet format/version
- packet type id
- session uid
- session/frame identifiers
- player car index

`parseTelemetryPacket` discriminates packet type and returns a typed payload.
`mergeFrame` combines partial packet payloads into an incremental normalized `TelemetryFrame`.

This keeps parser logic reusable and transport-agnostic for future titles.
