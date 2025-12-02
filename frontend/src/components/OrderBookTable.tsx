import type { Level } from "../types/orderbook";
import { formatPrice, calculateTotal } from "../utils/formatters";

interface Props {
  levels: Level[];
  side: "bid" | "ask";
}

export const OrderBookTable = ({ levels, side }: Props) => {
  const isBid = side === "bid";
  const title = isBid ? "Bids (Buy Orders)" : "Asks (Sell Orders)";
  const colorClass = isBid ? "green" : "red";
  const displayLevels = isBid ? levels : [...levels].reverse();

  return (
    <div className="bg-slate-900 rounded-lg border border-slate-800 overflow-hidden">
      <div
        className={`bg-${colorClass}-950/30 border-b border-${colorClass}-900/50 px-4 py-3`}
      >
        <h2
          className={`text-${colorClass}-400 font-semibold uppercase text-sm tracking-wide`}
        >
          {title}
        </h2>
      </div>
      <div className="overflow-auto max-h-100">
        <table className="w-full">
          <thead className="bg-slate-800/50 sticky top-0">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold text-gray-400 uppercase">
                Price
              </th>
              <th className="px-4 py-2 text-right text-xs font-semibold text-gray-400 uppercase">
                Size
              </th>
              <th className="px-4 py-2 text-right text-xs font-semibold text-gray-400 uppercase">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {displayLevels.length > 0 ? (
              displayLevels.map((level, idx) => (
                <tr
                  key={idx}
                  className={`hover:bg-${colorClass}-950/10 transition-colors`}
                >
                  <td
                    className={`px-4 py-2 text-${colorClass}-400 font-mono text-sm`}
                  >
                    ${formatPrice(level.price)}
                  </td>
                  <td className="px-4 py-2 text-right text-gray-300 font-mono text-sm">
                    {level.size}
                  </td>
                  <td className="px-4 py-2 text-right text-gray-500 font-mono text-xs">
                    {calculateTotal(level.price, level.size)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-gray-600">
                  No {side} orders
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
