use super::types::OrderBookSnapshot;
use crate::logging::{spawn_log_streamer, LogBuffer};
use crate::orderbook::OrderBook;
use axum::{
    extract::{ws::WebSocket, State, WebSocketUpgrade},
    response::Response,
};
use futures_util::{SinkExt, StreamExt};
use std::sync::Arc;
use tokio::{
    sync::Mutex,
    time::{interval, Duration},
};

type AppState = Arc<Mutex<OrderBook>>;

pub async fn ws_handler(ws: WebSocketUpgrade, State(state): State<AppState>) -> Response {
    tracing::info!("New WebSocket client connected (orderbook stream)");
    ws.on_upgrade(|socket| handle_socket(socket, state))
}

async fn handle_socket(socket: WebSocket, orderbook: Arc<Mutex<OrderBook>>) {
    let (mut sender, _receiver) = socket.split();
    let mut ticker = interval(Duration::from_millis(100));

    loop {
        ticker.tick().await;

        let book = orderbook.lock().await;
        let levels = book.get_snapshot(10);

        let snapshot = OrderBookSnapshot {
            bids: levels.iter().take(10).cloned().collect(),
            asks: levels.iter().skip(10).cloned().collect(),
        };
        drop(book);

        if let Ok(msg) = serde_json::to_string(&snapshot) {
            if sender
                .send(axum::extract::ws::Message::Text(msg))
                .await
                .is_err()
            {
                tracing::info!("WebSocket client disconnected (orderbook stream)");
                break;
            }
        }
    }
}

pub async fn ws_logs_handler(
    ws: WebSocketUpgrade,
    State(log_buffer): State<LogBuffer>,
) -> Response {
    tracing::info!("New WebSocket client connected (log stream)");
    ws.on_upgrade(|socket| async move {
        let _ = spawn_log_streamer(socket, log_buffer).await;
    })
}
