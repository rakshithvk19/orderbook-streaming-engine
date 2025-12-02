import { useState } from "react";

interface Config {
  tcp_addr: string;
  websocket_addr: string;
  buffer_size: number;
  dbn_file: string;
}

interface Props {
  config: Config | null;
  loading: boolean;
  onUpdateBufferSize: (size: number) => void;
}

export const ConfigurationSettings = ({
  config,
  loading,
  onUpdateBufferSize,
}: Props) => {
  const [bufferSize, setBufferSize] = useState(config?.buffer_size || 100000);

  const handleUpdate = () => {
    onUpdateBufferSize(bufferSize);
  };

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-800 p-6">
      <h2 className="text-xl font-semibold text-white mb-4">
        ⚙️ Configuration Settings
      </h2>

      <div className="space-y-6">
        <div className="bg-slate-950 p-4 rounded-lg">
          <h3 className="text-white font-semibold mb-3 text-sm">
            Current Settings
          </h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">TCP Address:</span>
              <span className="text-white font-mono">{config?.tcp_addr}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">WebSocket:</span>
              <span className="text-white font-mono">
                {config?.websocket_addr}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Buffer Size:</span>
              <span className="text-white font-mono">
                {config?.buffer_size.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">DBN File:</span>
              <span className="text-white font-mono text-xs">
                {config?.dbn_file}
              </span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-gray-400 text-sm mb-2 font-semibold">
            Channel Buffer Size
          </label>
          <div className="flex gap-3">
            <input
              type="number"
              value={bufferSize}
              onChange={(e) => setBufferSize(Number(e.target.value))}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white font-mono"
              min={1000}
              max={1000000}
              step={1000}
              disabled={loading}
            />
            <button
              onClick={handleUpdate}
              disabled={loading}
              className={`bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition font-semibold ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              Update
            </button>
          </div>
          <p className="text-gray-500 text-xs mt-2">
            Range: 1,000 - 1,000,000 • Restart required
          </p>
        </div>
      </div>
    </div>
  );
};
