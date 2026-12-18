---
paths:
  - "backend/**/*.rs"
  - "backend/Cargo.toml"
---
# Rust

1. Handle every variant of an enum that changes the book
   - No `_ =>` arm on `Action` or `Side`: the arm hides an unhandled message
   - An `Action::try_from` that falls back to `None` hides a bad message too: count and log the message

2. Never panic on outside data
   - No `unwrap`, `expect`, `todo!` or unchecked index on a path that a file, a socket or a request can reach
   - Use `?` with `.context("what was being done")`, because a bare `?` loses the place
   - `expect` is fine for a state the code itself guarantees, with the reason as the message

3. Never drop a `Result` in silence
   - `let _ =` needs a one-line reason
   - Keep the `JoinHandle` of a spawned task and act when the task ends: a handle nobody awaits hides the error

4. Keep async threads free
   - No `std::fs`, `thread::sleep` or long loop in async code: use `spawn_blocking`
   - Keep a lock for the shortest block possible, and never across a socket, a file or a database call
   - Use bounded channels only

5. Choose what happens when a receiver falls behind
   - `recv()` returns `Lagged(n)` or `Closed`: match both, and treat only `Closed` as the end
   - After `Lagged` the book is wrong until a rebuild, so say so to the readers

6. Keep the per-message path cheap
   - No `String`, `format!`, clone or log line per message without a measurement
   - Borrow by default, and clone only with a reason

7. Bind SQL values
   - Never build SQL from values with `format!`
   - PostgreSQL takes at most 65,535 bound values per statement: 10,000 rows of 6 columns just fit
   - For bigger batches pass one array per column to `UNNEST`, or use `COPY`
   - A failed batch is retried or counted, never lost in silence

8. `unsafe` needs a decision from me and a `// SAFETY:` comment
