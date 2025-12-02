import { Header } from "../components/Header";
import { OrderBookTable } from "../components/OrderBookTable";
import { StatsFooter } from "../components/StatsFooter";
import { useWebSocket } from "../hooks/useWebSocket";
import { calculateMidPrice, calculateSpread } from "../utils/formatters";

export const OrderBookPage = () => {
  const { orderbook, connected } = useWebSocket("ws://localhost:3000/ws");

  const bestBid = orderbook?.bids[0]?.price || 0;
  const bestAsk = orderbook?.asks[0]?.price || 0;
  const midPrice = calculateMidPrice(bestBid, bestAsk);
  const spread = calculateSpread(bestBid, bestAsk);
  const totalDepth =
    (orderbook?.bids.length || 0) + (orderbook?.asks.length || 0);

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <Header midPrice={midPrice} spread={spread} connected={connected} />
        <div className="grid grid-cols-2 gap-4">
          <OrderBookTable levels={orderbook?.asks || []} side="ask" />
          <OrderBookTable levels={orderbook?.bids || []} side="bid" />
        </div>
        <StatsFooter
          bestBid={bestBid}
          bestAsk={bestAsk}
          totalDepth={totalDepth}
        />
      </div>
    </div>
  );
};
