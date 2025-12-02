import { useState, useEffect } from "react";

interface Config {
  tcp_addr: string;
  websocket_addr: string;
  buffer_size: number;
  dbn_file: string;
}

interface ComponentStatus {
  tcp_enabled: boolean;
  database_enabled: boolean;
  orderbook_enabled: boolean;
  dbn_reader_running: boolean;
}

interface Stats {
  messages_processed: number;
  orderbook_levels: number;
}

interface Message {
  text: string;
  type: "success" | "error" | "info";
}

const API_BASE = "http://localhost:3000";

export const useBackendControl = () => {
  const [config, setConfig] = useState<Config | null>(null);
  const [status, setStatus] = useState<ComponentStatus | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [loading, setLoading] = useState(false);

  const showMessage = (text: string, type: "success" | "error" | "info") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  const fetchConfig = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/config`);
      const data = await res.json();
      setConfig(data);
    } catch (err) {
      console.error("Failed to fetch config", err);
    }
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/control/status`);
      setStatus(await res.json());
    } catch (err) {
      console.error("Failed to fetch status", err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/stats`);
      setStats(await res.json());
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  };

  const toggleDbnReader = async () => {
    const isRunning = status?.dbn_reader_running || false;
    const endpoint = isRunning ? "/api/control/stop" : "/api/control/start";

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, { method: "POST" });
      const data = await res.json();
      showMessage(data.message, "success");
      await fetchStatus();
    } catch (err) {
      showMessage(
        `Error ${isRunning ? "stopping" : "starting"} DBN reader`,
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleComponent = async (
    component: "tcp" | "database" | "orderbook",
    enabled: boolean
  ) => {
    setLoading(true);
    try {
      const action = enabled ? "enable" : "disable";
      const res = await fetch(
        `${API_BASE}/api/control/${component}/${action}`,
        { method: "POST" }
      );
      const data = await res.json();
      showMessage(data.message, "success");
      await fetchStatus();
    } catch (err) {
      showMessage(`Error toggling ${component}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const updateBufferSize = async (bufferSize: number) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/config/buffer-size`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ buffer_size: bufferSize }),
      });
      const data = await res.json();
      showMessage(data.message, "success");
    } catch (err) {
      showMessage("Error updating buffer size", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
    fetchStatus();
    fetchStats();

    const interval = setInterval(() => {
      fetchStatus();
      fetchStats();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return {
    config,
    status,
    stats,
    message,
    loading,
    toggleDbnReader,
    toggleComponent,
    updateBufferSize,
  };
};
