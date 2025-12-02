export const formatPrice = (price: number): string => {
  return (price / 1_000_000_000).toFixed(2);
};

export const calculateSpread = (bestBid: number, bestAsk: number): number => {
  return (bestAsk - bestBid) / 1_000_000_000;
};

export const calculateMidPrice = (bestBid: number, bestAsk: number): number => {
  return (bestBid + bestAsk) / 2 / 1_000_000_000;
};

export const calculateTotal = (price: number, size: number): string => {
  return (size * parseFloat(formatPrice(price))).toFixed(2);
};
