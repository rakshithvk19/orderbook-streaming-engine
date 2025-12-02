import { useEffect, useState } from "react";
import type { OrderBookSnapshot } from "../types/orderbook";

export const useWebSocket = (url: string) => {
  const [orderbook, setOrderbook] = useState<OrderBookSnapshot | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const ws = new WebSocket(url);

    ws.onopen = () => {
      setConnected(true);
    };

    ws.onmessage = (event) => {
      const data: OrderBookSnapshot = JSON.parse(event.data);
      setOrderbook(data);
    };

    ws.onerror = (error) => {
      setConnected(false);
    };

    ws.onclose = () => {
      setConnected(false);
    };

    return () => ws.close();
  }, [url]);

  return { orderbook, connected };
};
