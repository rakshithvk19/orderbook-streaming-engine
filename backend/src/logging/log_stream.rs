use super::log_buffer::LogBuffer;
use anyhow::Result;
use axum::extract::ws::{Message, WebSocket};
use futures_util::{SinkExt, StreamExt};
use tokio::task::JoinHandle;

pub fn spawn_log_streamer(socket: WebSocket, log_buffer: LogBuffer) -> JoinHandle<Result<()>> {
    tokio::spawn(async move { handle_log_stream(socket, log_buffer).await })
}

async fn handle_log_stream(socket: WebSocket, log_buffer: LogBuffer) -> Result<()> {
    let (mut sender, mut receiver) = socket.split();
    
    // Send historical logs
    let history = log_buffer.get_history();
    
    for (i, log_entry) in history.iter().enumerate() {
        if let Ok(json) = serde_json::to_string(&log_entry) {
            if sender.send(Message::Text(json)).await.is_err() {
                return Ok(());
            }
        }
    }
    
    // Subscribe to new logs
    let mut rx = log_buffer.subscribe();

    let send_task = tokio::spawn(async move {
        let mut count = 0;
        loop {
            match rx.recv().await {
                Ok(log_entry) => {
                    count += 1;
                    if let Ok(json) = serde_json::to_string(&log_entry) {
                        if sender.send(Message::Text(json)).await.is_err() {
                            break;
                        }
                    }
                }
                Err(e) => {
                    break;
                }
            }
        }
    });

    while let Some(msg) = receiver.next().await {
        if msg.is_err() {
            break;
        }
    }

    send_task.abort();
    Ok(())
}