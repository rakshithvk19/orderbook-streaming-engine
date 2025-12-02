use dbn::enums::Side;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, HashMap};

pub type Price = i64;
pub type Size = u32;
pub type OrderId = u64;

#[derive(Clone, Serialize, Deserialize, Debug)]
pub struct Level {
    pub price: Price,
    pub size: Size,
}

#[derive(Clone, Debug)]
pub struct Order {
    pub order_id: OrderId,
    pub price: Price,
    pub size: Size,
    pub side: Side,
}

#[derive(Clone, Serialize, Deserialize)]
pub struct OrderBook {
    pub bids: BTreeMap<Price, Size>,
    pub asks: BTreeMap<Price, Size>,
    #[serde(skip)]
    pub orders: HashMap<OrderId, Order>,
}

impl OrderBook {
    pub fn new() -> Self {
        Self {
            bids: BTreeMap::new(),
            asks: BTreeMap::new(),
            orders: HashMap::new(),
        }
    }

    pub fn add_order(&mut self, order_id: OrderId, side: Side, price: Price, size: Size) {
        self.orders.insert(
            order_id,
            Order {
                order_id,
                price,
                size,
                side,
            },
        );

        match side {
            Side::Bid => *self.bids.entry(price).or_insert(0) += size,
            Side::Ask => *self.asks.entry(price).or_insert(0) += size,
            _ => {}
        }
    }

    pub fn cancel_order(&mut self, order_id: OrderId) {
        if let Some(order) = self.orders.remove(&order_id) {
            match order.side {
                Side::Bid => {
                    if let Some(level_size) = self.bids.get_mut(&order.price) {
                        *level_size = level_size.saturating_sub(order.size);
                        if *level_size == 0 {
                            self.bids.remove(&order.price);
                        }
                    }
                }
                Side::Ask => {
                    if let Some(level_size) = self.asks.get_mut(&order.price) {
                        *level_size = level_size.saturating_sub(order.size);
                        if *level_size == 0 {
                            self.asks.remove(&order.price);
                        }
                    }
                }
                _ => {}
            }
        }
    }

    pub fn modify_order(&mut self, order_id: OrderId, new_price: Price, new_size: Size) {
        if let Some(old_order) = self.orders.get(&order_id).cloned() {
            self.cancel_order(order_id);
            self.add_order(order_id, old_order.side, new_price, new_size);
        }
    }

    pub fn clear_side(&mut self, side: Side) {
        match side {
            Side::Bid => {
                self.bids.clear();
                self.orders.retain(|_, o| !matches!(o.side, Side::Bid));
            }
            Side::Ask => {
                self.asks.clear();
                self.orders.retain(|_, o| !matches!(o.side, Side::Ask));
            }
            _ => {}
        }
    }

    pub fn get_snapshot(&self, depth: usize) -> Vec<Level> {
        self.bids
            .iter()
            .rev()
            .take(depth)
            .chain(self.asks.iter().take(depth))
            .map(|(&price, &size)| Level { price, size })
            .collect()
    }
}
