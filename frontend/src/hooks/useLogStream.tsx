import { useEffect, useState, useRef } from "react";

export interface LogEntry {
  timestamp: string;
  level: "ERROR" | "WARN" | "INFO" | "DEBUG" | "TRACE";
  target: string;
  message: string;
}

export const useLogStream = (url: string) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
    };

    ws.onmessage = (event) => {
      const log: LogEntry = JSON.parse(event.data);
      setLogs((prev) => {
        const updated = [...prev, log];
        return updated.length > 1000 ? updated.slice(-1000) : updated;
      });
    };

    ws.onerror = (error) => {
      setConnected(false);
    };

    ws.onclose = () => {
      setConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [url]);

  const clearLogs = () => {
    setLogs([]);
  };

  return { logs, connected, clearLogs };
};
