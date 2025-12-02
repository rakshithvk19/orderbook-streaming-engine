interface Props {
  totalMessages: number;
  messagesPerSec: number;
  p50LatencyUs: number;
  p90LatencyUs: number;
  p99LatencyUs: number;
  uptimeSeconds: number;
  orderbookLevels: number;
}

export const PerformanceStats = ({
  totalMessages,
  messagesPerSec,
  p50LatencyUs,
  p90LatencyUs,
  p99LatencyUs,
  uptimeSeconds,
  orderbookLevels,
}: Props) => {
  const formatLatency = (us: number) => {
    if (us < 1000) return `${us.toFixed(0)}µs`;
    return `${(us / 1000).toFixed(2)}ms`;
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs}s`;
  };

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 mb-6">
      <h2 className="text-xl font-semibold text-white mb-4">
        📊 Live Performance Metrics
      </h2>
      
      {/* Top row - Throughput */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-slate-950 p-4 rounded">
          <div className="text-gray-500 text-xs mb-1">Total Messages</div>
          <div className="text-white font-mono text-2xl font-bold">
            {totalMessages.toLocaleString()}
          </div>
        </div>
        <div className="bg-blue-950/30 border border-blue-800 p-4 rounded">
          <div className="text-blue-400 text-xs mb-1">Throughput</div>
          <div className="text-blue-300 font-mono text-2xl font-bold">
            {messagesPerSec.toLocaleString(undefined, { maximumFractionDigits: 0 })} msg/s
          </div>
        </div>
        <div className="bg-slate-950 p-4 rounded">
          <div className="text-gray-500 text-xs mb-1">Uptime</div>
          <div className="text-white font-mono text-lg font-bold">
            {formatUptime(uptimeSeconds)}
          </div>
        </div>
      </div>

      {/* Bottom row - Latencies */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-green-950/30 border border-green-800 p-4 rounded">
          <div className="text-green-400 text-xs mb-1">p50 Latency</div>
          <div className="text-green-300 font-mono text-xl font-bold">
            {formatLatency(p50LatencyUs)}
          </div>
        </div>
        <div className="bg-yellow-950/30 border border-yellow-800 p-4 rounded">
          <div className="text-yellow-400 text-xs mb-1">p90 Latency</div>
          <div className="text-yellow-300 font-mono text-xl font-bold">
            {formatLatency(p90LatencyUs)}
          </div>
        </div>
        <div className="bg-orange-950/30 border border-orange-800 p-4 rounded">
          <div className="text-orange-400 text-xs mb-1">p99 Latency</div>
          <div className="text-orange-300 font-mono text-xl font-bold">
            {formatLatency(p99LatencyUs)}
          </div>
        </div>
        <div className="bg-slate-950 p-4 rounded">
          <div className="text-gray-500 text-xs mb-1">Book Levels</div>
          <div className="text-white font-mono text-xl font-bold">
            {orderbookLevels}
          </div>
        </div>
      </div>
    </div>
  );
};
