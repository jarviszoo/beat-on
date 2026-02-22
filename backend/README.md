# Onbeat Backend

Reference backend for the Onbeat + SteadyStep PRD.

## What this implements

- Session lifecycle/config APIs over HTTP.
- Telemetry ingestion endpoint that returns pacing commands in real time (`POST /telemetry`).
- SteadyStep cadence correction (`Pace Nudge`) with threshold + cap controls.
- Onbeat tempo adaptation with `match` and `pacer` modes.
- Basic terrain compensation hook (`terrainCompensationFactor`).

## Run

```bash
cd backend
npm start
```

Server defaults to `http://localhost:8080`.

## API

### Health

- `GET /health`

### Create session

- `POST /sessions`
- Request body supports overrides, e.g.

```json
{
  "profile": "steadystep",
  "targetSpm": 170,
  "thresholdSpm": 5,
  "maxNudgeSpm": 5
}
```

### Update session config

- `PATCH /sessions/:sessionId`

### Ingest telemetry

- `POST /telemetry?sessionId=<id>`
- Request body:

```json
{
  "spm": 158,
  "speedMps": 3.0,
  "ts": 1730000000000
}
```

Response body contains either:

- `cadence_adjustment` command for `steadystep` profile, or
- `tempo_adjustment` command for `onbeat` profile.
