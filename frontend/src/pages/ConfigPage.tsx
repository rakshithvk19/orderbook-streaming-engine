import { useBackendControl } from "../hooks/useBackendControl";
import { useLogStream } from "../hooks/useLogStream";
import { useMetrics } from "../hooks/useMetrics";
import { MessageBanner } from "../components/MessageBanner";
import { BackendControls } from "../components/BackendControls";
import { PerformanceStats } from "../components/PerformanceStats";
import { ConfigurationSettings } from "../components/ConfigurationSettings";
import { LogViewer } from "../components/LogViewer";

export const ConfigPage = () => {
  const {
    config,
    status,
    stats,
    message,
    loading,
    toggleDbnReader,
    toggleComponent,
    updateBufferSize,
  } = useBackendControl();

  const {
    logs,
    connected: logsConnected,
    clearLogs,
  } = useLogStream("ws://localhost:3000/ws/logs");

  const { metrics } = useMetrics();

  return (
    <div className="p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-6">
          System Configuration & Control
        </h1>

        {/* Message Banner */}
        {message && (
          <MessageBanner message={message.text} type={message.type} />
        )}

        {/* Backend Controls */}
        <BackendControls
          status={status}
          loading={loading}
          onToggleDbnReader={toggleDbnReader}
          onToggleComponent={toggleComponent}
        />

        {/* Performance Stats */}
        <PerformanceStats
          totalMessages={metrics?.total_messages || 0}
          messagesPerSec={metrics?.messages_per_sec || 0}
          p50LatencyUs={metrics?.p50_latency_us || 0}
          p90LatencyUs={metrics?.p90_latency_us || 0}
          p99LatencyUs={metrics?.p99_latency_us || 0}
          uptimeSeconds={metrics?.uptime_seconds || 0}
          orderbookLevels={stats?.orderbook_levels || 0}
        />

        {/* Configuration Settings */}
        <ConfigurationSettings
          config={config}
          loading={loading}
          onUpdateBufferSize={updateBufferSize}
        />

        {/* Live Logs */}
        <LogViewer logs={logs} connected={logsConnected} onClear={clearLogs} />

        {/* Warning Banner */}
        <div className="mt-6 bg-yellow-900/20 border border-yellow-700 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <span className="text-yellow-400 text-xl">⚠️</span>
            <div>
              <h3 className="text-yellow-400 font-semibold text-sm">
                Demo Panel
              </h3>
              <p className="text-yellow-400/80 text-xs mt-1">
                For demonstration. Production requires authentication.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
