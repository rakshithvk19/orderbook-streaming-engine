use dbn::enums::{Action, Side};
use dbn::record::MboMsg;
use serde::{Deserialize, Serialize};

pub type Price = i64;
pub type Size = u32;
pub type OrderId = u64;

/// MBO record for TCP streaming
#[derive(Clone, Serialize, Deserialize, Debug)]
pub struct MboStreamRecord {
    pub order_id: OrderId,
    pub action: Action,
    pub side: Side,
    pub price: Price,
    pub size: Size,
    pub timestamp: u64,
}

impl MboStreamRecord {
    /// Convert from dbn::MboMsg to streamable format
    pub fn from_dbn(msg: &MboMsg) -> Self {
        Self {
            order_id: msg.order_id,
            action: Action::try_from(msg.action as u8).unwrap_or(Action::None),
            side: Side::try_from(msg.side as u8).unwrap_or(Side::None),
            price: msg.price,
            size: msg.size,
            timestamp: msg.hd.ts_event,
        }
    }

    /// Serialize to newline-delimited JSON for TCP streaming
    pub fn to_json_line(&self) -> Result<String, serde_json::Error> {
        let mut json = serde_json::to_string(self)?;
        json.push('\n');
        Ok(json)
    }
}
