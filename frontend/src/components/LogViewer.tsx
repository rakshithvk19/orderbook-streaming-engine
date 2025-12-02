import { useRef, useState, useMemo } from "react";
import type { LogEntry } from "../hooks/useLogStream";

interface Props {
  logs: LogEntry[];
  connected: boolean;
  onClear: () => void;
}

type LogLevel = "ALL" | "ERROR" | "WARN" | "INFO" | "DEBUG" | "TRACE";

export const LogViewer = ({ logs, connected, onClear }: Props) => {
  const [filterLevel, setFilterLevel] = useState<LogLevel>("ALL");
  // const [autoScroll, setAutoScroll] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  // const prevLogsLengthRef = useRef(0);

  const filteredLogs = useMemo(() => {
    return filterLevel === "ALL"
      ? logs
      : logs.filter((log) => log.level === filterLevel);
  }, [logs, filterLevel]);

  // COMMENTED OUT - CAUSING INFINITE LOOP
  // const scrollToBottom = useCallback(() => {
  //   if (autoScroll && scrollRef.current && logs.length > prevLogsLengthRef.current) {
  //     scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  //     prevLogsLengthRef.current = logs.length;
  //   }
  // }, [logs.length, autoScroll]);
  // scrollToBottom();

  // const handleScroll = () => {
  //   if (!scrollRef.current) return;
  //   const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
  //   const isAtBottom = scrollHeight - scrollTop - clientHeight < 50;
  //   setAutoScroll(isAtBottom);
  // };


  return (
    <div className="bg-slate-900 rounded-lg border border-slate-800 p-6 mt-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-semibold text-white">📜 Live Logs</h2>
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                connected ? "bg-green-500 animate-pulse" : "bg-red-500"
              }`}
            />
            <span className="text-sm text-gray-400">
              {connected ? "Streaming" : "Disconnected"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value as LogLevel)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-white"
          >
            <option value="ALL">All Levels</option>
            <option value="ERROR">ERROR</option>
            <option value="WARN">WARN</option>
            <option value="INFO">INFO</option>
            <option value="DEBUG">DEBUG</option>
            <option value="TRACE">TRACE</option>
          </select>

          {/* COMMENTED OUT AUTO-SCROLL TOGGLE */}
          {/* <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="w-4 h-4 rounded bg-slate-950 border-slate-700"
            />
            <span className="text-sm text-gray-400">Auto-scroll</span>
          </label> */}

          <button
            onClick={onClear}
            className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-1.5 rounded-lg text-sm transition"
          >
            Clear
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        // onScroll={handleScroll}  // COMMENTED OUT
        className="bg-slate-950 rounded-lg border border-slate-800 h-96 overflow-y-auto font-mono text-xs"
      >
        {filteredLogs.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            No logs yet...
          </div>
        ) : (
          <div className="p-3 space-y-1">
            {filteredLogs.map((log, idx) => (
              <LogLine key={`${log.timestamp}-${idx}`} log={log} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-2 text-xs text-gray-500">
        Showing {filteredLogs.length} of {logs.length} logs
      </div>
    </div>
  );
};

const LogLine = ({ log }: { log: LogEntry }) => {
  const levelStyles = {
    ERROR: "bg-red-950/30 border-l-4 border-red-500 text-red-400",
    WARN: "bg-yellow-950/30 border-l-4 border-yellow-500 text-yellow-400",
    INFO: "bg-blue-950/30 border-l-4 border-blue-500 text-blue-400",
    DEBUG: "bg-slate-800/50 border-l-4 border-gray-500 text-gray-400",
    TRACE: "bg-slate-900/50 border-l-4 border-gray-600 text-gray-500",
  };

  const timestamp = new Date(log.timestamp).toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className={`px-3 py-1.5 rounded ${levelStyles[log.level]}`}>
      <span className="text-gray-500">[{timestamp}]</span>
      <span className="mx-2 font-bold">[{log.level}]</span>
      <span className="text-gray-400">[{log.target}]</span>
      <span className="ml-2">{log.message}</span>
    </div>
  );
};
