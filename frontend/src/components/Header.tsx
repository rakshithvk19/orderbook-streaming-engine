import { ConnectionStatus } from "./ConnectionStatus";

interface Props {
  midPrice: number;
  spread: number;
  connected: boolean;
}

export const Header = ({ midPrice, spread, connected }: Props) => {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">
            Order Book - CLX5
          </h1>
          <p className="text-gray-500 text-sm">WTI Crude Oil Futures</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-gray-400 text-xs">Mid Price</div>
            <div className="text-white font-mono text-xl font-bold">
              ${midPrice.toFixed(2)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-gray-400 text-xs">Spread</div>
            <div className="text-yellow-400 font-mono text-xl font-bold">
              ${spread.toFixed(2)}
            </div>
          </div>
          <ConnectionStatus connected={connected} />
        </div>
      </div>
    </div>
  );
};
