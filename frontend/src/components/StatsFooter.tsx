interface Props {
  bestBid: number;
  bestAsk: number;
  totalDepth: number;
}

export const StatsFooter = ({ bestBid, bestAsk, totalDepth }: Props) => {
  return (
    <div className="mt-6 grid grid-cols-3 gap-4">
      <div className="bg-slate-900 rounded-lg border border-slate-800 px-4 py-3">
        <div className="text-gray-500 text-xs mb-1">Best Bid</div>
        <div className="text-green-400 font-mono text-lg font-bold">
          ${(bestBid / 1_000_000_000).toFixed(2)}
        </div>
      </div>
      <div className="bg-slate-900 rounded-lg border border-slate-800 px-4 py-3">
        <div className="text-gray-500 text-xs mb-1">Best Ask</div>
        <div className="text-red-400 font-mono text-lg font-bold">
          ${(bestAsk / 1_000_000_000).toFixed(2)}
        </div>
      </div>
      <div className="bg-slate-900 rounded-lg border border-slate-800 px-4 py-3">
        <div className="text-gray-500 text-xs mb-1">Total Depth</div>
        <div className="text-blue-400 font-mono text-lg font-bold">
          {totalDepth} levels
        </div>
      </div>
    </div>
  );
};
