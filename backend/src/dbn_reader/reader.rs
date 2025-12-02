use crate::control::ComponentState;
use anyhow::Result;
use dbn::{decode::dbn::Decoder, decode::DecodeStream, record::MboMsg};
use fallible_streaming_iterator::FallibleStreamingIterator;
use std::{fs::File, thread, time::Duration};
use tokio::{sync::broadcast, task::spawn_blocking, task::JoinHandle};

pub fn spawn_dbn_reader(
    path: String,
    tx: broadcast::Sender<MboMsg>,
    state: ComponentState,
) -> JoinHandle<Result<()>> {
    tokio::spawn(async move { spawn_blocking(move || dbn_reader(&path, tx, state)).await? })
}

fn dbn_reader(path: &str, tx: broadcast::Sender<MboMsg>, state: ComponentState) -> Result<()> {
    let file = File::open(path)?;
    let decoder = Decoder::new(file)?;
    let mut dbn_stream = decoder.decode_stream::<MboMsg>();

    tracing::info!("Starting DBN file reading from: {}", path);
    let mut count = 0u64;
    let start = std::time::Instant::now();

    loop {
        // Check if we should pause BEFORE reading next message
        while !state.dbn_running.load(std::sync::atomic::Ordering::Relaxed) {
            thread::sleep(Duration::from_millis(100));
        }

        // Now try to read next message
        match dbn_stream.next() {
            Ok(Some(mbo_msg)) => {
                let _ = tx.send(mbo_msg.clone());
                count += 1;

                if count % 100_000 == 0 {
                    let elapsed = start.elapsed();
                    let msg_per_sec = count as f64 / elapsed.as_secs_f64();
                    tracing::info!("Processed {} messages ({:.0} msg/sec)", count, msg_per_sec);
                }
            }
            Ok(None) => {
                // End of stream
                break;
            }
            Err(e) => {
                tracing::error!("Error reading DBN stream: {}", e);
                return Err(e.into());
            }
        }
    }

    let elapsed = start.elapsed();
    tracing::info!(
        "Finished: {} messages in {:?} ({:.0} msg/sec)",
        count,
        elapsed,
        count as f64 / elapsed.as_secs_f64()
    );
    // state.set_dbn_running(false);

    Ok(())
}
