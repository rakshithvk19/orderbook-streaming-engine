export interface Config {
  tcp_addr: string;
  websocket_addr: string;
  buffer_size: number;
  dbn_file: string;
}

export interface ComponentStatus {
  tcp_enabled: boolean;
  database_enabled: boolean;
  orderbook_enabled: boolean;
  dbn_reader_running: boolean;
}

export interface Stats {
  messages_processed: number;
  orderbook_levels: number;
}

export type MessageType = "success" | "error" | "info";
