export interface Level {
  price: number;
  size: number;
}

export interface OrderBookSnapshot {
  bids: Level[];
  asks: Level[];
}
