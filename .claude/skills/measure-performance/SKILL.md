---
name: measure-performance
description: Use before any change that claims to make the engine, the database writer or the frontend faster, and before writing a performance number in README.md. Covers splitting the path into measured segments, the baseline, one-change variants, proving that no message was lost, and reporting the result. Not for ordinary bug fixes.
---

# Measure performance

A faster engine that loses messages is a broken engine. Prove correctness first,
then speed.

## Name the metric

Never collapse the question into "fast". Pick the metric the change is about:

| Metric | Where |
|---|---|
| Throughput, in messages per second | DBN reader, book, TCP client, database writer |
| Latency p50, p95 and p99 per message | from the channel send to the book update |
| Freshness: the age of the newest message in the book | snapshot and browser |
| Queue depth and lag | how far each broadcast receiver is behind |
| Messages lost | count sent, minus count handled, per consumer |
| Render time per snapshot | browser |

`MetricsCollector` times only the book update, lock wait included. The collector
does not measure the time a message waited in the channel, so the p99 the API
reports is not end-to-end latency.

## Map the path

Measure each segment alone before blaming one:

```text
DBN file -> reader -> broadcast channel -> book (lock) -> snapshot -> WebSocket -> browser render
                                        -> TCP client (JSON, socket)
                                        -> database writer (batch, SQL)
```

## The loop

1. Write down the metric, the target and what must not change. The target is the
   user's decision.
2. Record the baseline: the exact command, a `--release` build, the input and its
   message count, the machine, and the result of at least three runs.
3. State one hypothesis, and change one thing.
4. Run the same command on the same input. Keep failed runs in the record.
5. Reject a variant that fails a test, loses a message or changes the final book,
   however fast the variant is.
6. Stop when the target is met, or when the gain is inside the spread between
   runs.
7. Run the baseline and the winner once more, back to back.

Keep the record in `ignored/perf-<slug>.md`:

| Variant | Hypothesis | Runs | Messages in / handled | Same final book? | Keep? |
|---|---|---|---|---|---|

## Where to look first

1. Work that need not happen: a clone, a format, a log line or a lock per message.
2. Batching: one lock or one write for many messages.
3. Splitting the hot path from the slow one, so a slow client never delays the
   book.
4. Backpressure: a bound on every queue, and a decision on what happens when the
   queue is full.

## Traps

- A debug build's numbers mean nothing.
- The reader can outrun every consumer. A high reader rate with lagging receivers
  measures the reader, not the engine.
- A component whose flag is off skips messages at full speed. Check the flags
  before reading a throughput number.
- The compiler removes work whose result nobody uses. Use `std::hint::black_box`.
- A file in `backend/benches/` can't import a binary crate. A benchmark needs a
  library target first, and that split is the user's decision.

## Report

Give the command, the input, the machine, before, after, the spread and the
message counts. Say "fastest variant measured", never "optimal". Name what was not
measured.
