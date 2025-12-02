export const ArchitecturePage = () => {
  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">
          System Architecture
        </h1>
        <p className="text-gray-400 mb-8">
          High-performance order book streaming engine with real-time control,
          metrics, and observability
        </p>

        {/* Project Overview */}
        <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-3">
            Project Overview
          </h2>
          <p className="text-gray-300 text-sm leading-relaxed mb-4">
            A high-performance order book streaming engine that processes
            market-by-order (MBO) data from Databento's binary format and
            reconstructs a live order book. Built on Tokio's async runtime, the
            system streams to multiple consumers via TCP and WebSocket
            protocols. Features a React frontend with real-time controls to
            start/stop processing and enable/disable individual components (TCP
            server, database writer, orderbook processor) on the fly.
          </p>
        </div>

        {/* Key Design Decisions */}
        <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Key Design Decisions
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-semibold text-sm mb-2">
                Broadcast Channels
              </h3>
              <p className="text-gray-400 text-xs">
                Single source (DBN reader) fans out to multiple consumers
                without blocking. Enables independent processing speeds.
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-semibold text-sm mb-2">
                In-Memory OrderBook
              </h3>
              <p className="text-gray-400 text-xs">
                BTreeMap ensures O(log n) operations and automatic price
                sorting. No database lookups on critical path.
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-semibold text-sm mb-2">
                Graceful Degradation
              </h3>
              <p className="text-gray-400 text-xs">
                System continues operating if database fails. All components
                independently toggleable via control API.
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-semibold text-sm mb-2">
                Batched Database Writes
              </h3>
              <p className="text-gray-400 text-xs">
                Fire-and-forget async writes (10K msgs or 1 sec). Never blocks
                event processing.
              </p>
            </div>
          </div>
        </div>

        {/* Architecture Diagram */}
        <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Architecture Diagram
          </h2>
          <div className="bg-white p-6 rounded">
            <img
              src="/orderbook-streaming-architecture.svg"
              alt="System Architecture Diagram"
              className="w-full h-auto"
            />
          </div>
        </div>
        {/* Core Components */}
        <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Core Backend Components
          </h2>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-950 p-4 rounded border-l-4 border-blue-500">
              <h3 className="text-white font-semibold mb-2 text-sm">
                DBN Reader
              </h3>
              <p className="text-gray-400 text-xs mb-2">
                Parses Databento binary format, broadcasts to all consumers
              </p>
              <div className="text-xs text-gray-500">
                <div>• Pausable via API</div>
                <div>• 1.4M msg/sec</div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded border-l-4 border-purple-500">
              <h3 className="text-white font-semibold mb-2 text-sm">
                OrderBook Engine
              </h3>
              <p className="text-gray-400 text-xs mb-2">
                Reconstructs from MBO events
              </p>
              <div className="text-xs text-gray-500">
                <div>• BTreeMap + HashMap</div>
                <div>• O(log n) operations</div>
                <div>• p50/p90/p99 tracking</div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded border-l-4 border-yellow-500">
              <h3 className="text-white font-semibold mb-2 text-sm">
                Metrics Collector
              </h3>
              <p className="text-gray-400 text-xs mb-2">
                Real-time performance monitoring
              </p>
              <div className="text-xs text-gray-500">
                <div>• 10K sample buffer</div>
                <div>• Percentile calculation</div>
                <div>• Uptime tracking</div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded border-l-4 border-green-500">
              <h3 className="text-white font-semibold mb-2 text-sm">
                Log Buffer & Streamer
              </h3>
              <p className="text-gray-400 text-xs mb-2">
                Captures and streams logs
              </p>
              <div className="text-xs text-gray-500">
                <div>• JSON log parsing</div>
                <div>• 1K buffer capacity</div>
                <div>• Historical replay</div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded border-l-4 border-red-500">
              <h3 className="text-white font-semibold mb-2 text-sm">
                Control State Manager
              </h3>
              <p className="text-gray-400 text-xs mb-2">
                Runtime component control
              </p>
              <div className="text-xs text-gray-500">
                <div>• Atomic bool switches</div>
                <div>• TCP/DB/OrderBook toggle</div>
                <div>• Start/stop reader</div>
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded border-l-4 border-orange-500">
              <h3 className="text-white font-semibold mb-2 text-sm">
                TCP Server
              </h3>
              <p className="text-gray-400 text-xs mb-2">Raw MBO streaming</p>
              <div className="text-xs text-gray-500">
                <div>• Port 8080</div>
                <div>• 500K+ msg/sec</div>
                <div>• Newline-delimited JSON</div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance, Tech Stack, and Channels - Side by Side */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
            <h2 className="text-xl font-semibold text-white mb-4">
              Performance
            </h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400 text-xs">DBN Processing</span>
                <span className="text-green-400 font-mono text-xs">
                  1.4M msg/sec
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 text-xs">TCP Streaming</span>
                <span className="text-green-400 font-mono text-xs">
                  500K+ msg/sec
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 text-xs">Latency (p99)</span>
                <span className="text-green-400 font-mono text-xs">
                  &lt;50ms
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 text-xs">WS Clients</span>
                <span className="text-green-400 font-mono text-xs">
                  100+ concurrent
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400 text-xs">Memory</span>
                <span className="text-green-400 font-mono text-xs">~50MB</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
            <h2 className="text-xl font-semibold text-white mb-4">
              Tech Stack
            </h2>
            <div className="space-y-2">
              <div>
                <span className="text-gray-500 text-xs">Backend</span>
                <p className="text-white text-xs">Rust + Axum + Tokio</p>
              </div>
              <div>
                <span className="text-gray-500 text-xs">Frontend</span>
                <p className="text-white text-xs">React 19 + TypeScript</p>
              </div>
              <div>
                <span className="text-gray-500 text-xs">Database</span>
                <p className="text-white text-xs">TimescaleDB (PG 16)</p>
              </div>
              <div>
                <span className="text-gray-500 text-xs">Protocols</span>
                <p className="text-white text-xs">TCP, WebSocket, REST</p>
              </div>
              <div>
                <span className="text-gray-500 text-xs">Data Format</span>
                <p className="text-white text-xs">DBN (Databento Binary)</p>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Channels</h2>
            <div className="space-y-3">
              <div className="bg-slate-950 p-3 rounded">
                <h3 className="text-yellow-400 font-semibold text-xs mb-1">
                  MboMsg Channel
                </h3>
                <p className="text-gray-400 text-xs mb-1">
                  Buffer: 100K messages
                </p>
                <p className="text-gray-500 text-xs">→ TCP, OrderBook, DB</p>
              </div>
              <div className="bg-slate-950 p-3 rounded">
                <h3 className="text-green-400 font-semibold text-xs mb-1">
                  LogEntry Channel
                </h3>
                <p className="text-gray-400 text-xs mb-1">Buffer: 1K entries</p>
                <p className="text-gray-500 text-xs">→ WebSocket clients</p>
              </div>
            </div>
          </div>
        </div>

        {/* Module Structure */}
        <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            Backend Module Structure
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-mono text-sm mb-2">
                dbn_reader/
              </h3>
              <p className="text-gray-400 text-xs">
                Reads DBN file, broadcasts MboMsg to channels with pause/resume
                control
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-mono text-sm mb-2">tcp/</h3>
              <p className="text-gray-400 text-xs">
                Raw TCP streaming server (client.rs, server.rs, types.rs)
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-mono text-sm mb-2">
                orderbook/
              </h3>
              <p className="text-gray-400 text-xs">
                Order book engine (book.rs, processor.rs, saver.rs)
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-mono text-sm mb-2">api/</h3>
              <p className="text-gray-400 text-xs">
                WebSocket + REST (server.rs, rest.rs, websocket.rs, types.rs)
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-mono text-sm mb-2">
                database/
              </h3>
              <p className="text-gray-400 text-xs">
                TimescaleDB connection pool, batched writer with graceful
                failure
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-mono text-sm mb-2">control/</h3>
              <p className="text-gray-400 text-xs">
                Component state manager with atomic bools (state.rs)
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-mono text-sm mb-2">metrics/</h3>
              <p className="text-gray-400 text-xs">
                Performance metrics collector with percentile calculation
              </p>
            </div>
            <div className="bg-slate-950 p-4 rounded">
              <h3 className="text-blue-400 font-mono text-sm mb-2">logging/</h3>
              <p className="text-gray-400 text-xs">
                Log buffer and WebSocket log streamer (log_buffer.rs,
                log_stream.rs)
              </p>
            </div>
          </div>
        </div>

        {/* API Endpoints */}
        <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            🔌 API Endpoints
          </h2>

          <div className="grid grid-cols-2 gap-6">
            {/* Left Column */}
            <div>
              <h3 className="text-white font-semibold text-sm mb-3">
                WebSocket Endpoints
              </h3>
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-mono">
                    WS
                  </span>
                  <span className="text-white font-mono text-xs">/ws</span>
                  <span className="text-gray-500 text-xs">
                    Order book (10/sec)
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-blue-600 text-white px-2 py-1 rounded text-xs font-mono">
                    WS
                  </span>
                  <span className="text-white font-mono text-xs">/ws/logs</span>
                  <span className="text-gray-500 text-xs">Live logs</span>
                </div>
              </div>

              <h3 className="text-white font-semibold text-sm mb-3">
                REST Endpoints
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-green-600 text-white px-2 py-1 rounded text-xs font-mono">
                    GET
                  </span>
                  <span className="text-white font-mono text-xs">/health</span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-green-600 text-white px-2 py-1 rounded text-xs font-mono">
                    GET
                  </span>
                  <span className="text-white font-mono text-xs">
                    /api/config
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-green-600 text-white px-2 py-1 rounded text-xs font-mono">
                    GET
                  </span>
                  <span className="text-white font-mono text-xs">
                    /api/stats
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-green-600 text-white px-2 py-1 rounded text-xs font-mono">
                    GET
                  </span>
                  <span className="text-white font-mono text-xs">
                    /api/metrics
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-green-600 text-white px-2 py-1 rounded text-xs font-mono">
                    GET
                  </span>
                  <span className="text-white font-mono text-xs">
                    /api/control/status
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div>
              <h3 className="text-white font-semibold text-sm mb-3">
                Control Endpoints
              </h3>
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-yellow-600 text-white px-2 py-1 rounded text-xs font-mono">
                    POST
                  </span>
                  <span className="text-white font-mono text-xs">
                    /api/control/start
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-yellow-600 text-white px-2 py-1 rounded text-xs font-mono">
                    POST
                  </span>
                  <span className="text-white font-mono text-xs">
                    /api/control/stop
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-yellow-600 text-white px-2 py-1 rounded text-xs font-mono">
                    POST
                  </span>
                  <span className="text-white font-mono text-xs">
                    /api/control/tcp/enable|disable
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-yellow-600 text-white px-2 py-1 rounded text-xs font-mono">
                    POST
                  </span>
                  <span className="text-white font-mono text-xs">
                    /api/control/database/enable|disable
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-yellow-600 text-white px-2 py-1 rounded text-xs font-mono">
                    POST
                  </span>
                  <span className="text-white font-mono text-xs">
                    /api/control/orderbook/enable|disable
                  </span>
                </div>
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-yellow-600 text-white px-2 py-1 rounded text-xs font-mono">
                    POST
                  </span>
                  <span className="text-white font-mono text-xs">
                    /api/config/buffer-size
                  </span>
                </div>
              </div>

              <h3 className="text-white font-semibold text-sm mb-3">
                TCP Endpoint
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-3 bg-slate-950 p-3 rounded">
                  <span className="bg-purple-600 text-white px-2 py-1 rounded text-xs font-mono">
                    TCP
                  </span>
                  <span className="text-white font-mono text-xs">:8080</span>
                  <span className="text-gray-500 text-xs">
                    Raw MBO streaming
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Database Schema */}
        <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 mb-6">
          <h2 className="text-xl font-semibold text-white mb-4">
            🗄️ Database Schema
          </h2>
          <pre className="text-xs text-gray-300 bg-slate-950 p-4 rounded overflow-x-auto font-mono">
            {`CREATE TABLE mbo_events (
    ts_event TIMESTAMPTZ NOT NULL,
    order_id BIGINT NOT NULL,
    action CHAR(1) NOT NULL,  -- A/C/M/R/T/F
    side CHAR(1) NOT NULL,    -- B/A
    price BIGINT NOT NULL,
    size INTEGER NOT NULL
);

SELECT create_hypertable('mbo_events', 'ts_event');
CREATE INDEX idx_order_id ON mbo_events (order_id);

-- Batched insert strategy: 10K messages or 1 second interval
-- Graceful degradation: System runs without DB if connection fails`}
          </pre>
          <p className="text-gray-400 text-sm mb-3 mt-4">
            Single hypertable storing all market-by-order events with automatic
            time-based partitioning.
          </p>
        </div>
      </div>
    </div>
  );
};
