use super::types::{ComponentStatusResponse, ControlResponse};
use super::types::{ConfigResponse, StatsResponse, UpdateBufferRequest};
use crate::control::ComponentState;
use crate::metrics::MetricsCollector;
use crate::orderbook::OrderBook;
use axum::{extract::State, Json};
use std::sync::Arc;
use tokio::sync::Mutex;

//this is placeholder
pub async fn health_check() -> Json<serde_json::Value> {
    Json(serde_json::json!({"status": "healthy"}))
}

// need to read from env variables
pub async fn get_config() -> Json<ConfigResponse> {
    Json(ConfigResponse {
        tcp_addr: "127.0.0.1:8080".to_string(),
        websocket_addr: "127.0.0.1:3000".to_string(),
        buffer_size: 100_000,
        dbn_file: "../CLX5_mbo.dbn".to_string(),
    })
}

// message processed should come from observability
pub async fn get_stats(State(orderbook): State<Arc<Mutex<OrderBook>>>) -> Json<StatsResponse> {
    let book = orderbook.lock().await;
    Json(StatsResponse {
        messages_processed: 38212,
        orderbook_levels: book.bids.len() + book.asks.len(),
    })
}

pub async fn get_metrics(State(metrics): State<MetricsCollector>) -> Json<serde_json::Value> {
    let m = metrics.get_metrics();
    Json(serde_json::json!({
        "total_messages": m.total_messages,
        "messages_per_sec": m.messages_per_sec,
        "p50_latency_us": m.p50_latency_us,
        "p90_latency_us": m.p90_latency_us,
        "p99_latency_us": m.p99_latency_us,
        "uptime_seconds": m.uptime_seconds
    }))
}

pub async fn update_buffer_size(
    Json(payload): Json<UpdateBufferRequest>,
) -> Result<Json<serde_json::Value>, (axum::http::StatusCode, String)> {
    if payload.buffer_size < 1000 || payload.buffer_size > 1_000_000 {
        return Err((
            axum::http::StatusCode::BAD_REQUEST,
            "Buffer size must be between 1000 and 1000000".to_string(),
        ));
    }

    Ok(Json(serde_json::json!({
        "success": true,
        "message": "Buffer size updated (restart required)"
    })))
}

pub async fn get_status(State(state): State<ComponentState>) -> Json<ComponentStatusResponse> {
    Json(ComponentStatusResponse {
        tcp_enabled: state.is_tcp_enabled(),
        database_enabled: state.is_db_enabled(),
        orderbook_enabled: state.is_orderbook_enabled(),
        dbn_reader_running: state.is_dbn_running(),
    })
}

pub async fn enable_tcp(State(state): State<ComponentState>) -> Json<ControlResponse> {
    state.set_tcp(true);
    tracing::info!("TCP streaming enabled via API");
    Json(ControlResponse {
        success: true,
        message: "TCP streaming enabled".to_string(),
    })
}

pub async fn disable_tcp(State(state): State<ComponentState>) -> Json<ControlResponse> {
    state.set_tcp(false);
    tracing::warn!("TCP streaming disabled via API");
    Json(ControlResponse {
        success: true,
        message: "TCP streaming disabled".to_string(),
    })
}

pub async fn enable_database(State(state): State<ComponentState>) -> Json<ControlResponse> {
    state.set_db(true);
    tracing::info!("Database writer enabled via API");
    Json(ControlResponse {
        success: true,
        message: "Database writer enabled".to_string(),
    })
}

pub async fn disable_database(State(state): State<ComponentState>) -> Json<ControlResponse> {
    state.set_db(false);
    tracing::warn!("Database writer disabled via API");
    Json(ControlResponse {
        success: true,
        message: "Database writer disabled".to_string(),
    })
}

pub async fn enable_orderbook(State(state): State<ComponentState>) -> Json<ControlResponse> {
    state.set_orderbook(true);
    tracing::info!("OrderBook processor enabled via API");
    Json(ControlResponse {
        success: true,
        message: "OrderBook processor enabled".to_string(),
    })
}

pub async fn disable_orderbook(State(state): State<ComponentState>) -> Json<ControlResponse> {
    state.set_orderbook(false);
    tracing::warn!("OrderBook processor disabled via API");
    Json(ControlResponse {
        success: true,
        message: "OrderBook processor disabled".to_string(),
    })
}

pub async fn start_processing(State(state): State<ComponentState>) -> Json<ControlResponse> {
    state.set_dbn_running(true);
    tracing::info!("DBN reader STARTED via API");
    Json(ControlResponse {
        success: true,
        message: "Backend processing started".to_string(),
    })
}

pub async fn stop_processing(State(state): State<ComponentState>) -> Json<ControlResponse> {
    state.set_dbn_running(false);
    tracing::warn!("DBN reader STOPPED via API");
    Json(ControlResponse {
        success: true,
        message: "Backend processing stopped".to_string(),
    })
}
