import { useEffect, useState } from "react";

interface Metrics {
  total_messages: number;
  messages_per_sec: number;
  p50_latency_us: number;
  p90_latency_us: number;
  p99_latency_us: number;
  uptime_seconds: number;
}

const API_BASE = "http://localhost:3000";

export const useMetrics = () => {
  const [metrics, setMetrics] = useState<Metrics | null>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/metrics`);
        const data = await res.json();
        setMetrics(data);
      } catch (err) {
        console.error("Failed to fetch metrics", err);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 1000);

    return () => clearInterval(interval);
  }, []);

  return { metrics };
};
