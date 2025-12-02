use crate::orderbook::Level;
use serde::{Deserialize, Serialize};

#[derive(Clone, Serialize)]
pub struct OrderBookSnapshot {
    pub bids: Vec<Level>,
    pub asks: Vec<Level>,
}

#[derive(Serialize)]
pub struct ConfigResponse {
    pub tcp_addr: String,
    pub websocket_addr: String,
    pub buffer_size: usize,
    pub dbn_file: String,
}

#[derive(Deserialize)]
pub struct UpdateBufferRequest {
    pub buffer_size: usize,
}

#[derive(Serialize)]
pub struct StatsResponse {
    pub messages_processed: u64,
    pub orderbook_levels: usize,
}

#[derive(Serialize)]
pub struct ComponentStatusResponse {
    pub tcp_enabled: bool,
    pub database_enabled: bool,
    pub orderbook_enabled: bool,
    pub dbn_reader_running: bool,
}

#[derive(Serialize)]
pub struct ControlResponse {
    pub success: bool,
    pub message: String,
}
