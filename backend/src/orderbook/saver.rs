use super::book::OrderBook;
use anyhow::Result;
use std::sync::Arc;
use tokio::{fs::File, io::AsyncWriteExt, sync::Mutex};

/// Save order book to JSON file
pub async fn save_to_json(orderbook: &Arc<Mutex<OrderBook>>, path: &str) -> Result<()> {
    let book = orderbook.lock().await;
    let json = serde_json::to_string_pretty(&*book)?;

    let mut file = File::create(path).await?;
    file.write_all(json.as_bytes()).await?;

    tracing::info!("Order book saved to {}", path);
    Ok(())
}
