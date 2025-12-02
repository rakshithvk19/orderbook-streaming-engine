use super::{rest, websocket};
use crate::control::ComponentState;
use crate::logging::LogBuffer;
use crate::metrics::MetricsCollector;
use crate::orderbook::OrderBook;
use anyhow::Result;
use axum::{
    routing::{get, post},
    Router,
};
use std::sync::Arc;
use tokio::{sync::Mutex, task::JoinHandle};
use tower_http::cors::{Any, CorsLayer};

pub fn spawn_server(
    addr: String,
    orderbook: Arc<Mutex<OrderBook>>,
    control_state: ComponentState,
    log_buffer: LogBuffer,
    metrics: MetricsCollector,
) -> JoinHandle<Result<()>> {
    tokio::spawn(async move {
        start_server(&addr, orderbook, control_state, log_buffer, metrics).await
    })
}

async fn start_server(
    addr: &str,
    orderbook: Arc<Mutex<OrderBook>>,
    control_state: ComponentState,
    log_buffer: LogBuffer,
    metrics: MetricsCollector,
) -> Result<()> {
    // Routes that need orderbook state
    let orderbook_routes = Router::new()
        .route("/ws", get(websocket::ws_handler))
        .route("/api/stats", get(rest::get_stats))
        .with_state(orderbook);

    // Routes that need log buffer
    let log_routes = Router::new()
        .route("/ws/logs", get(websocket::ws_logs_handler))
        .with_state(log_buffer);

    // Routes that need metrics
    let metrics_routes = Router::new()
        .route("/api/metrics", get(rest::get_metrics))
        .with_state(metrics);

    // Routes that need control state
    let control_routes = Router::new()
        .route("/api/control/status", get(rest::get_status))
        .route("/api/control/start", post(rest::start_processing))
        .route("/api/control/stop", post(rest::stop_processing))
        .route("/api/control/tcp/enable", post(rest::enable_tcp))
        .route("/api/control/tcp/disable", post(rest::disable_tcp))
        .route("/api/control/database/enable", post(rest::enable_database))
        .route(
            "/api/control/database/disable",
            post(rest::disable_database),
        )
        .route(
            "/api/control/orderbook/enable",
            post(rest::enable_orderbook),
        )
        .route(
            "/api/control/orderbook/disable",
            post(rest::disable_orderbook),
        )
        .with_state(control_state);

    // Routes with no state
    let stateless_routes = Router::new()
        .route("/health", get(rest::health_check))
        .route("/api/config", get(rest::get_config))
        .route("/api/config/buffer-size", post(rest::update_buffer_size));

    // Merge all routes
    let app = Router::new()
        .merge(orderbook_routes)
        .merge(log_routes)
        .merge(metrics_routes)
        .merge(control_routes)
        .merge(stateless_routes)
        .layer(
            CorsLayer::new()
                .allow_origin(Any)
                .allow_methods(Any)
                .allow_headers(Any),
        );

    let listener = tokio::net::TcpListener::bind(addr).await?;
    tracing::info!("API server listening on {addr}");
    axum::serve(listener, app).await?;
    Ok(())
}
