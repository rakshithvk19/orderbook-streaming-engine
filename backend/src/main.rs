mod api;
mod control;
mod database;
mod dbn_reader;
mod logging;
mod metrics;
mod orderbook;
mod tcp;

use dbn::record::MboMsg;
use logging::LogBuffer;
use metrics::MetricsCollector;
use orderbook::OrderBook;
use std::sync::Arc;
use tokio::sync::{broadcast, Mutex};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    // Initialize logging with buffer BEFORE anything else
    let log_buffer = LogBuffer::new(1000);
    logging::init_logging(log_buffer.clone());

    tracing::info!("🚀 Orderbook Streaming Engine starting...");

    dotenvy::dotenv().ok();
    tracing::info!("✅ Environment variables loaded");

    let control_state = control::init_state();
    let metrics = metrics::init_metrics();

    let database_url = std::env::var("DATABASE_URL")?;
    let tcp_addr = std::env::var("TCP_ADDR").unwrap_or("127.0.0.1:8080".to_string());
    let ws_addr = std::env::var("WEBSOCKET_ADDR").unwrap_or("127.0.0.1:3000".to_string());
    let dbn_path = std::env::var("DBN_FILE_PATH").unwrap_or("../CLX5_mbo.dbn".to_string());
    let buffer_size = std::env::var("MBO_BUFFER_SIZE")
        .unwrap_or("100000".to_string())
        .parse::<usize>()?;

    // Try to connect to database with retries and graceful degradation
    tracing::info!("Connecting to database...");
    let db_pool = match database::create_pool(&database_url).await {
        Ok(pool) => match database::test_connection(&pool).await {
            Ok(_) => {
                tracing::info!("✅ Database connected successfully");
                Some(pool)
            }
            Err(e) => {
                tracing::warn!("⚠️ Database test failed: {}. Running without database.", e);
                None
            }
        },
        Err(e) => {
            tracing::warn!(
                "⚠️ Database connection failed: {}. Running without database.",
                e
            );
            None
        }
    };

    tracing::info!(
        "Initializing orderbook and broadcast channel (buffer: {})",
        buffer_size
    );
    let orderbook = Arc::new(Mutex::new(OrderBook::new()));
    let (mbo_tx, _) = broadcast::channel::<MboMsg>(buffer_size);

    tracing::info!("Spawning backend services...");
    let dbn_handle = dbn_reader::spawn_dbn_reader(dbn_path, mbo_tx.clone(), control_state.clone());
    let _tcp_handle = tcp::spawn_tcp_server(tcp_addr.clone(), mbo_tx.clone(), control_state.clone());
    let _ob_handle = orderbook::spawn_ob_processor(
        orderbook.clone(),
        mbo_tx.clone(),
        control_state.clone(),
        metrics.clone(),
    );
    let _ws_handle = api::spawn_server(
        ws_addr.clone(),
        orderbook.clone(),
        control_state.clone(),
        log_buffer,
        metrics,
    );

    // Only spawn DB writer if we have a connection
    if let Some(pool) = db_pool {
        let _db_handle = database::spawn_db_writer(pool, mbo_tx, control_state.clone());
        tracing::info!("💾 Database writer started");
    } else {
        tracing::warn!("💾 Database writer skipped - no database connection");
    }

    tracing::info!("✅ All services started successfully");
    tracing::info!("TCP Server: {}", tcp_addr);
    tracing::info!("WebSocket/API Server: {}", ws_addr);

    dbn_handle.await??;
    orderbook::save_to_json(&orderbook, "orderbook_final.json").await?;

    tracing::info!("All systems running");
    tokio::signal::ctrl_c().await?;
    Ok(())
}
