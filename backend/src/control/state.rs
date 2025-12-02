use std::sync::{
    atomic::{AtomicBool, Ordering},
    Arc,
};

#[derive(Clone)]
pub struct ComponentState {
    pub tcp_enabled: Arc<AtomicBool>,
    pub database_enabled: Arc<AtomicBool>,
    pub orderbook_enabled: Arc<AtomicBool>,
    pub dbn_running: Arc<AtomicBool>,
}

impl ComponentState {
    pub fn new() -> Self {
        Self {
            tcp_enabled: Arc::new(AtomicBool::new(false)),
            database_enabled: Arc::new(AtomicBool::new(false)),
            orderbook_enabled: Arc::new(AtomicBool::new(false)),
            dbn_running: Arc::new(AtomicBool::new(false)),
        }
    }

    pub fn is_tcp_enabled(&self) -> bool {
        self.tcp_enabled.load(Ordering::Relaxed)
    }

    pub fn is_db_enabled(&self) -> bool {
        self.database_enabled.load(Ordering::Relaxed)
    }

    pub fn is_orderbook_enabled(&self) -> bool {
        self.orderbook_enabled.load(Ordering::Relaxed)
    }

    pub fn is_dbn_running(&self) -> bool {
        self.dbn_running.load(Ordering::Relaxed)
    }

    pub fn set_tcp(&self, enabled: bool) {
        self.tcp_enabled.store(enabled, Ordering::Relaxed);
    }

    pub fn set_db(&self, enabled: bool) {
        self.database_enabled.store(enabled, Ordering::Relaxed);
    }

    pub fn set_orderbook(&self, enabled: bool) {
        self.orderbook_enabled.store(enabled, Ordering::Relaxed);
    }

    pub fn set_dbn_running(&self, running: bool) {
        self.dbn_running.store(running, Ordering::Relaxed);
    }
}

pub fn init_state() -> ComponentState {
    let state = ComponentState::new();
    tracing::info!("Control state initialized (tcp: {}, db: {}, orderbook: {})",
        state.is_tcp_enabled(),
        state.is_db_enabled(),
        state.is_orderbook_enabled()
    );
    state
}
