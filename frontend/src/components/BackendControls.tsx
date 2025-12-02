interface ComponentStatus {
  tcp_enabled: boolean;
  database_enabled: boolean;
  orderbook_enabled: boolean;
  dbn_reader_running: boolean;
}

interface Props {
  status: ComponentStatus | null;
  loading: boolean;
  onToggleDbnReader: () => void;
  onToggleComponent: (
    component: "tcp" | "database" | "orderbook",
    enabled: boolean
  ) => void;
}

export const BackendControls = ({
  status,
  loading,
  onToggleDbnReader,
  onToggleComponent,
}: Props) => {
  const isRunning = status?.dbn_reader_running || false;

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 mb-6">
      <h2 className="text-xl font-semibold text-white mb-4">
        🎛️ Backend Controls
      </h2>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* DBN Reader Control */}
        <div className="bg-slate-950 p-4 rounded-lg border border-slate-700">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-white font-semibold text-sm">DBN Reader</h4>
            <div
              className={`w-2 h-2 rounded-full ${
                isRunning ? "bg-green-500 animate-pulse" : "bg-gray-500"
              }`}
            />
          </div>
          <p className="text-gray-500 text-xs mb-3">
            {"Controls the DBN data reader and decoder process."}
          </p>
          <div className="flex gap-2">
            <button
              onClick={onToggleDbnReader}
              disabled={loading}
              className={`flex-1 px-4 py-2 rounded-lg font-semibold transition text-sm cursor-pointer ${
                isRunning
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : "bg-green-600 hover:bg-green-700 text-white"
              } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              {isRunning ? "Stop" : "Start"}
            </button>
            <button
              disabled={loading || isRunning}
              className="px-4 py-2 rounded-lg font-semibold transition text-sm bg-slate-700 hover:bg-slate-600 text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Placeholder for symmetry */}
        <div className="bg-slate-950 p-4 rounded-lg border border-slate-700 opacity-50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-gray-500 font-semibold text-sm">Reserved</h4>
            <div className="w-2 h-2 rounded-full bg-gray-600" />
          </div>
          <p className="text-gray-600 text-xs mb-3">Future controls</p>
          <div className="h-9"></div>
        </div>
      </div>

      {/* Component Consumers */}
      <div>
        <h3 className="text-white font-semibold mb-3 text-sm">
          Component Consumers
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <ComponentToggle
            title="TCP Stream"
            subtitle="Port 8080"
            enabled={status?.tcp_enabled || false}
            isRunning={isRunning}
            loading={loading}
            onChange={(enabled) => onToggleComponent("tcp", enabled)}
          />
          <ComponentToggle
            title="Database"
            subtitle="TimescaleDB"
            enabled={status?.database_enabled || false}
            isRunning={isRunning}
            loading={loading}
            onChange={(enabled) => onToggleComponent("database", enabled)}
          />
          <ComponentToggle
            title="OrderBook"
            subtitle="In-Memory"
            enabled={status?.orderbook_enabled || false}
            isRunning={isRunning}
            loading={loading}
            onChange={(enabled) => onToggleComponent("orderbook", enabled)}
          />
        </div>
      </div>
    </div>
  );
};

interface ComponentToggleProps {
  title: string;
  subtitle: string;
  enabled: boolean;
  isRunning: boolean;
  loading: boolean;
  onChange: (enabled: boolean) => void;
}

const ComponentToggle = ({
  title,
  subtitle,
  enabled,
  isRunning,
  loading,
  onChange,
}: ComponentToggleProps) => {
  return (
    <div className="bg-slate-950 p-4 rounded-lg border border-slate-700">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-white font-semibold text-sm">{title}</h4>
        <div
          className={`w-2 h-2 rounded-full ${
            enabled && isRunning ? "bg-green-500" : enabled ? "bg-yellow-500" : "bg-gray-500"
          }`}
        />
      </div>
      <p className="text-gray-500 text-xs mb-3">{subtitle}</p>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => onChange(e.target.checked)}
          disabled={loading}  
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600 peer-disabled:opacity-50"></div>
        <span className="ml-3 text-sm text-gray-400">
          {enabled ? "ON" : "OFF"}
        </span>
      </label>
    </div>
  );
};