use crate::control::ComponentState;
use anyhow::Result;
use dbn::record::MboMsg;
use sqlx::PgPool;
use tokio::{
    sync::broadcast,
    task::JoinHandle,
    time::{interval, Duration},
};

pub fn spawn_db_writer(
    pool: PgPool,
    tx: broadcast::Sender<MboMsg>,
    state: ComponentState,
) -> JoinHandle<Result<()>> {
    tokio::spawn(async move { write_to_db(pool, tx, state).await })
}

async fn write_to_db(
    pool: PgPool,
    tx: broadcast::Sender<MboMsg>,
    state: ComponentState,
) -> Result<()> {
    let mut rx = tx.subscribe();
    let mut buffer = Vec::with_capacity(10_000);
    let mut ticker = interval(Duration::from_secs(1));
    
    tracing::info!("💾 Database writer task started (batch: 10K, interval: 1s)");

    loop {
        tokio::select! {
                   Ok(msg) = rx.recv() => {


        if !state.is_db_enabled() {
                           continue;
                       }



                       buffer.push(msg);

                       if buffer.len() >= 10_000 {
                           batch_insert(&pool, &buffer).await?;
                           buffer.clear();
                       }
                   }
                   _ = ticker.tick() => {
                       if !buffer.is_empty() {
                           batch_insert(&pool, &buffer).await?;
                           buffer.clear();
                       }
                   }
               }
    }
}

async fn batch_insert(pool: &PgPool, messages: &[MboMsg]) -> Result<()> {
    let mut query = String::from(
        "INSERT INTO mbo_events (ts_event, order_id, action, side, price, size) VALUES ",
    );

    for (i, msg) in messages.iter().enumerate() {
        if i > 0 {
            query.push(',');
        }
        query.push_str(&format!(
            "(to_timestamp({}), {}, '{}', '{}', {}, {})",
            msg.hd.ts_event as f64 / 1_000_000_000.0,
            msg.order_id,
            msg.action as u8 as char,
            msg.side as u8 as char,
            msg.price,
            msg.size
        ));
    }

    let start = std::time::Instant::now();
    sqlx::query(&query).execute(pool).await?;
    let elapsed = start.elapsed();
    tracing::info!("✅ Inserted {} messages to database in {:?}", messages.len(), elapsed);
    Ok(())
}
