use super::book::OrderBook;
use crate::control::ComponentState;
use crate::metrics::MetricsCollector;
use anyhow::Result;
use dbn::{enums::Action, record::MboMsg, Side};
use std::sync::Arc;
use tokio::{
    sync::{broadcast, Mutex},
    task::JoinHandle,
    time::Instant,
};

/// Spawn orderbook processor that consumes MBO messages and builds order book
pub fn spawn_ob_processor(
    orderbook: Arc<Mutex<OrderBook>>,
    tx: broadcast::Sender<MboMsg>,
    state: ComponentState,
    metrics: MetricsCollector,
) -> JoinHandle<Result<()>> {
    tokio::spawn(async move { process_orderbook(orderbook, tx, state, metrics).await })
}

/// Process MBO messages and update order book
async fn process_orderbook(
    orderbook: Arc<Mutex<OrderBook>>,
    tx: broadcast::Sender<MboMsg>,
    state: ComponentState,
    metrics: MetricsCollector,
) -> Result<()> {
    let mut rx = tx.subscribe();
    let mut count = 0u64;

    tracing::info!("📊 OrderBook processor task started");

    while let Ok(msg) = rx.recv().await {
        if !state.is_orderbook_enabled() {
            continue;
        }

        let start = Instant::now();
        
        let mut book = orderbook.lock().await;

        // Convert c_char to enum
        let action = Action::try_from(msg.action as u8).unwrap_or(Action::None);
        let side = Side::try_from(msg.side as u8).unwrap_or(Side::None);

        match action {
            Action::Add => {
                book.add_order(msg.order_id, side, msg.price, msg.size);
            }
            Action::Cancel => {
                book.cancel_order(msg.order_id);
            }
            Action::Modify => {
                book.modify_order(msg.order_id, msg.price, msg.size);
            }
            Action::Clear => {
                book.clear_side(side);
            }
            Action::Trade | Action::Fill => {
                // Ignore trades/fills for order book reconstruction
            }
            _ => {}
        }

        drop(book);
        
        let latency_us = start.elapsed().as_micros() as u64;
        metrics.record_message(latency_us);

        count += 1;
        
        if count % 10000 == 0 {
            tracing::debug!("OrderBook processed {} messages", count);
        }
    }

    tracing::info!(
        "✅ Order book reconstruction complete: {} messages processed",
        count
    );
    Ok(())
}
