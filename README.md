# Orderbook Streaming Engine

High-performance order book reconstruction system with real-time streaming, time-series storage, and observability.

> First built in 2025. Now being revamped with a terminal-style interface, containers and CI.

## Overview

A high-performance order book streaming engine that processes market-by-order (MBO) data from Databento's binary format and reconstructs a live order book. Built on Tokio's async runtime, the system streams to multiple consumers via TCP and WebSocket protocols. Features a React frontend with real-time controls to start/stop processing and enable/disable individual components on the fly.

## Architecture

![Architecture Diagram](assets/architecture-diagram.svg)

## Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Rust + Axum + Tokio |
| Frontend | React 19 + TypeScript + Vite |
| Database | TimescaleDB (PostgreSQL 16) |
| Protocols | TCP, WebSocket, REST |
| Data Format | DBN (Databento Binary) |

## Performance

| Metric | Value |
|--------|-------|
| DBN Processing | 1.4M msg/sec |
| TCP Streaming | 500K+ msg/sec |
| Latency (p99) | <50ms |
| WebSocket Clients | 100+ concurrent |
| Memory | ~50MB |

## Key Design Decisions

- **Broadcast Channels**: Single source (DBN reader) fans out to multiple consumers without blocking
- **In-Memory OrderBook**: BTreeMap ensures O(log n) operations and automatic price sorting
- **Graceful Degradation**: System continues operating if database fails
- **Batched Database Writes**: Fire-and-forget async writes (10K msgs or 1 sec)
- **Runtime Control**: All components independently toggleable via REST API

## Quick Start

### Prerequisites

- Rust 1.75+
- Node.js 20+
- Docker & Docker Compose
- DBN data file (`CLX5_mbo.dbn`)

### Local Development

```bash
# Backend
cd backend
cp .env.example .env  # Configure database URL
cargo run --release

# Frontend (separate terminal)
cd frontend
npm install
npm run dev
```

## API Endpoints

### WebSocket
| Endpoint | Description |
|----------|-------------|
| `WS /ws` | Order book snapshots (10/sec) |
| `WS /ws/logs` | Live log streaming |

### REST
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/config` | Current configuration |
| GET | `/api/stats` | Order book statistics |
| GET | `/api/metrics` | Performance metrics |
| GET | `/api/control/status` | Component status |
| POST | `/api/control/start` | Start DBN reader |
| POST | `/api/control/stop` | Stop DBN reader |
| POST | `/api/control/tcp/enable` | Enable TCP streaming |
| POST | `/api/control/tcp/disable` | Disable TCP streaming |
| POST | `/api/control/database/enable` | Enable DB writer |
| POST | `/api/control/database/disable` | Disable DB writer |
| POST | `/api/control/orderbook/enable` | Enable orderbook processor |
| POST | `/api/control/orderbook/disable` | Disable orderbook processor |
| POST | `/api/config/buffer-size` | Update buffer size |

### TCP
| Port | Description |
|------|-------------|
| 8080 | Raw MBO streaming (newline-delimited JSON) |

## Project Structure

```
orderbook-streaming-engine/
├── backend/
│   └── src/
│       ├── main.rs           # Entry point
│       ├── api/              # REST + WebSocket handlers
│       ├── control/          # Runtime component control
│       ├── database/         # TimescaleDB writer
│       ├── dbn_reader/       # DBN file parser
│       ├── logging/          # Log buffer & streaming
│       ├── metrics/          # Performance collector
│       ├── orderbook/        # Order book engine
│       └── tcp/              # TCP streaming server
├── frontend/
│   └── src/
│       ├── components/       # React components
│       ├── hooks/            # Custom hooks
│       ├── pages/            # Route pages
│       └── types/            # TypeScript types
├── assets/                   # Architecture diagrams
└── LICENSE
```

## Database Schema

```sql
CREATE TABLE mbo_events (
    ts_event TIMESTAMPTZ NOT NULL,
    order_id BIGINT NOT NULL,
    action CHAR(1) NOT NULL,  -- A/C/M/R/T/F
    side CHAR(1) NOT NULL,    -- B/A
    price BIGINT NOT NULL,
    size INTEGER NOT NULL
);

SELECT create_hypertable('mbo_events', 'ts_event');
CREATE INDEX idx_order_id ON mbo_events (order_id);
```

## Configuration

Environment variables (see `backend/.env.example`):

```env
DATABASE_URL=postgres://user:pass@host:5432/db
TCP_ADDR=127.0.0.1:8080
WEBSOCKET_ADDR=127.0.0.1:3000
DBN_FILE_PATH=../CLX5_mbo.dbn
MBO_BUFFER_SIZE=100000
RUST_LOG=info
```

## License

[MIT](LICENSE)
