use serde::{Deserialize, Serialize};
use std::io::Write;
use std::sync::{Arc, Mutex};
use tokio::sync::broadcast;

#[derive(Clone, Serialize, Deserialize, Debug)]
pub struct LogEntry {
    pub timestamp: String,
    pub level: String,
    pub target: String,
    pub message: String,
}

#[derive(Clone)]
pub struct LogBuffer {
    buffer: Arc<Mutex<Vec<LogEntry>>>,
    tx: broadcast::Sender<LogEntry>,
}

impl LogBuffer {
    pub fn new(_capacity: usize) -> Self {
        let (tx, _) = broadcast::channel(1000);
        Self {
            buffer: Arc::new(Mutex::new(Vec::new())),
            tx,
        }
    }

    pub fn push(&self, entry: LogEntry) {
        let mut buffer = self.buffer.lock().unwrap();
        buffer.push(entry.clone());
        drop(buffer);
        let _ = self.tx.send(entry);
    }

    pub fn subscribe(&self) -> broadcast::Receiver<LogEntry> {
        self.tx.subscribe()
    }

    pub fn get_history(&self) -> Vec<LogEntry> {
        self.buffer.lock().unwrap().clone()
    }
}

struct LogWriter {
    buffer: LogBuffer,
}

impl Write for LogWriter {
    fn write(&mut self, buf: &[u8]) -> std::io::Result<usize> {
        if let Ok(s) = std::str::from_utf8(buf) {
            // Parse the JSON
            if let Ok(json) = serde_json::from_str::<serde_json::Value>(s) {
                let timestamp = json["timestamp"].as_str().unwrap_or("").to_string();
                let level = json["level"].as_str().unwrap_or("INFO").to_string();
                let target = json["target"].as_str().unwrap_or("app").to_string();
                let message = json["fields"]["message"].as_str().unwrap_or("").to_string();

                self.buffer.push(LogEntry {
                    timestamp,
                    level,
                    target,
                    message,
                });
            }
        }
        Ok(buf.len())
    }

    fn flush(&mut self) -> std::io::Result<()> {
        Ok(())
    }
}

pub fn init_logging(log_buffer: LogBuffer) {
    let writer = LogWriter { buffer: log_buffer };

    tracing_subscriber::fmt()
        .with_writer(move || writer.clone())
        .with_ansi(false)
        .with_target(true)
        .json()
        .init();
}

impl Clone for LogWriter {
    fn clone(&self) -> Self {
        Self {
            buffer: self.buffer.clone(),
        }
    }
}
