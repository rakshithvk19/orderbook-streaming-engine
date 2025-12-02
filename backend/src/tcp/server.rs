use crate::control::ComponentState;
use anyhow::Result;
use dbn::record::MboMsg;
use tokio::{net::TcpListener, sync::broadcast, task::JoinHandle};

pub fn spawn_tcp_server(
    addr: String,
    tx: broadcast::Sender<MboMsg>,
    state: ComponentState,
) -> JoinHandle<Result<()>> {
    tokio::spawn(async move { start_tcp_server(&addr, tx, state).await })
}

async fn start_tcp_server(
    addr: &str,
    tx: broadcast::Sender<MboMsg>,
    state: ComponentState,
) -> Result<()> {
    let listener = TcpListener::bind(addr).await?;
    tracing::info!("🌐 TCP streaming server listening on {}", addr);

    loop {
        match listener.accept().await {
            Ok((socket, client_addr)) => {
                tracing::info!("✅ TCP client connected: {}", client_addr);
                let rx = tx.subscribe();
                let state_clone = state.clone();

                tokio::spawn(async move {
                    if let Err(e) = crate::tcp::client::handle_client(socket, rx, state_clone).await
                    {
                        tracing::error!("❌ TCP client {} error: {}", client_addr, e);
                    }
                    tracing::info!("TCP client {} disconnected", client_addr);
                });
            }
            Err(e) => {
                tracing::error!("Failed to accept connection: {}", e);
            }
        }
    }
}
