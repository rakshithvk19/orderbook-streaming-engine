use serde::{Deserialize, Serialize};
use std::collections::VecDeque;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

#[derive(Clone, Serialize, Deserialize, Debug)]
pub struct Metrics {
    pub total_messages: u64,
    pub messages_per_sec: f64,
    pub p50_latency_us: f64,
    pub p90_latency_us: f64,
    pub p99_latency_us: f64,
    pub uptime_seconds: u64,
}

#[derive(Clone)]
pub struct MetricsCollector {
    inner: Arc<Mutex<MetricsInner>>,
}

struct MetricsInner {
    total_messages: u64,
    latencies: VecDeque<u64>, // microseconds
    start_time: Instant,
    last_second: Instant,
    messages_this_second: u64,
    messages_per_sec: f64,
}

impl MetricsCollector {
    pub fn new() -> Self {
        Self {
            inner: Arc::new(Mutex::new(MetricsInner {
                total_messages: 0,
                latencies: VecDeque::with_capacity(10000),
                start_time: Instant::now(),
                last_second: Instant::now(),
                messages_this_second: 0,
                messages_per_sec: 0.0,
            })),
        }
    }

    pub fn record_message(&self, latency_us: u64) {
        let mut inner = self.inner.lock().unwrap();
        inner.total_messages += 1;
        inner.messages_this_second += 1;

        // Keep last 10k latencies
        if inner.latencies.len() >= 10000 {
            inner.latencies.pop_front();
        }
        inner.latencies.push_back(latency_us);

        // Update msg/sec every second
        if inner.last_second.elapsed() >= Duration::from_secs(1) {
            inner.messages_per_sec = inner.messages_this_second as f64;
            inner.messages_this_second = 0;
            inner.last_second = Instant::now();
        }
    }

    pub fn get_metrics(&self) -> Metrics {
        let inner = self.inner.lock().unwrap();
        let mut sorted_latencies: Vec<u64> = inner.latencies.iter().copied().collect();
        sorted_latencies.sort_unstable();

        let p50 = percentile(&sorted_latencies, 50);
        let p90 = percentile(&sorted_latencies, 90);
        let p99 = percentile(&sorted_latencies, 99);

        Metrics {
            total_messages: inner.total_messages,
            messages_per_sec: inner.messages_per_sec,
            p50_latency_us: p50,
            p90_latency_us: p90,
            p99_latency_us: p99,
            uptime_seconds: inner.start_time.elapsed().as_secs(),
        }
    }
}

fn percentile(sorted: &[u64], p: usize) -> f64 {
    if sorted.is_empty() {
        return 0.0;
    }
    let idx = (sorted.len() * p / 100).min(sorted.len() - 1);
    sorted[idx] as f64
}

pub fn init_metrics() -> MetricsCollector {
    MetricsCollector::new()
}
