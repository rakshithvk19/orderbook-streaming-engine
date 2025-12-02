interface Props {
  connected: boolean;
}

export const ConnectionStatus = ({ connected }: Props) => {
  return (
    <div className="flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-lg border border-slate-800">
      <div
        className={`w-2 h-2 rounded-full ${
          connected ? "bg-green-500 animate-pulse" : "bg-red-500"
        }`}
      />
      <span className="text-sm text-gray-400">
        {connected ? "Live" : "Disconnected"}
      </span>
    </div>
  );
};
