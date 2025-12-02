use super::types::MboStreamRecord;
use crate::control::ComponentState;
use dbn::record::MboMsg;
use tokio::{io::AsyncWriteExt, net::TcpStream, sync::broadcast};

pub async fn handle_client(
    mut socket: TcpStream,
    mut rx: broadcast::Receiver<MboMsg>,
    state: ComponentState,
) -> Result<(), Box<dyn std::error::Error>> {
    let mut count = 0u64;
    let start = std::time::Instant::now();

    while let Ok(mbo_msg) = rx.recv().await {
        if !state.is_tcp_enabled() {
            continue;
        }

        // Convert to JSON format
        let stream_msg = MboStreamRecord::from_dbn(&mbo_msg);
        let json_line = stream_msg.to_json_line()?;

        if socket.write_all(json_line.as_bytes()).await.is_err() {
            break;
        }

        count += 1;

        if count % 1000 == 0 {
            socket.flush().await?;
        }
    }

    let elapsed = start.elapsed();
    let msg_per_sec = count as f64 / elapsed.as_secs_f64();
    tracing::info!("TCP client completed: {} messages in {:?} ({:.0} msg/sec)", count, elapsed, msg_per_sec);

    Ok(())
}
