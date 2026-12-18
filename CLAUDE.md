# Orderbook Streaming Engine

A Rust backend replays Databento market-by-order (MBO) messages from a DBN file
and rebuilds the order book. A React frontend shows the live book and controls
the backend. `README.md` holds the endpoints, the environment variables and the
database schema.

## Working with me

- I approve every git write. Start a commit only when I ask for one.
  - Show me the file list and the commit message first.
  - Then run `git add`, `git commit` and `git push` as three separate commands. A
    hook asks me before each one.
  - When I say no to one, stop. Don't run the next one or look for another route.
  - Never run any other git command that writes: no switch, checkout, reset,
    rebase, stash or merge. Hand me the command instead.
  - Read-only git is fine. Subagents never write with git.
- Break down every command you hand me, in bullets: one sentence on what the
  tool does, then one bullet per flag with what it does and why this command
  needs it. A command with no flags gets one line. I read these to learn.
- Explain in plain language first. I ask for code or depth when I want it.
- Stay on the issue at hand. Do not bundle notes about other bugs or branches.
- When you need my decision on a UI change, show the options side by side in
  an Artifact page. Publish the page once, then republish my changes to the
  same link. Record my decisions in the markdown notes, not only in the page.

## Workflow

Understand, then test, then build. Never change this order.

- A bug goes through `/fix`. A feature, a performance change or a UI change goes
  through `/feature`.
- Load the `deepcoding` skill before any non-trivial change.
- Load the `test-first` skill before writing or changing a test.
- Load the `subagent-orchestration` skill before dispatching any subagent.
- Load the `measure-performance` skill before a change that claims to be faster.
- Load the `live-market-ui` skill before changing a screen with live data.
- Load the `containers-and-ci` skill before writing a container or CI file.
- Scoping notes and diagnoses go in `ignored/`, which git ignores.

## The revamp

Four goals: a correct book, measured performance, live data, and a project that
is easy to run and show.

1. First part: the frontend looks and works like a Bloomberg terminal.
2. Second part: containers, CI/CD and clean docs.

Each piece of the revamp is a separate `/feature`. Nothing beyond the two lines
above is decided, so put layout, feed, container and CI choices to me.

## How the data flows

- The DBN reader (`backend/src/dbn_reader`) is the only source. The reader sends
  each `MboMsg` into one Tokio broadcast channel.
- Three consumers subscribe to the channel: the order book processor, the TCP
  server and the database writer.
- The WebSocket handler reads the shared `OrderBook` behind a Tokio mutex and
  sends a snapshot every 100 ms.
- `ComponentState` holds the on/off flags, and the REST handlers set the flags.
  Every flag starts off, so the reader waits for `POST /api/control/start`.

## What must stay true

- **The book matches the feed.** The `dbn` crate's docs define each action:
  - Add puts a new order in the book. Modify changes price, size or both
  - Cancel is full or partial, so the message's size counts
  - Clear resets the whole book for an instrument, whatever the side says
  - Trade, Fill and None never change the book
- Each price level equals the sum of the resting orders at that price. A level
  with no size left is gone.
- Prices stay `i64`, where one unit is 1e-9. Convert a price to a decimal only
  for display.
- A broadcast receiver that falls behind gets `RecvError::Lagged`, and the
  skipped messages are gone. Never treat `Lagged` as the end of the stream, and
  never keep serving a book that missed messages as if the book were right.
- A failed database never stops the book, the TCP server or the API.
- A performance number names the command, the data and the machine behind the
  number. Measure with a `--release` build, before and after the change. The
  numbers in `README.md` have no benchmark in the repo yet.

## Commands

Run every command from the repo root. Run the backend and frontend checks at the
same time, because neither needs the other.

| Check | Command |
|---|---|
| Rust format | `cargo fmt --manifest-path backend/Cargo.toml --check` |
| Rust lint | `cargo clippy --manifest-path backend/Cargo.toml --all-targets -- --deny warnings` |
| Rust tests | `cargo test --manifest-path backend/Cargo.toml <name>` |
| Frontend lint | `npm --prefix frontend run lint` |
| Frontend types and build | `npm --prefix frontend run build` |
| Frontend packages, when `frontend/node_modules` is missing | `npm --prefix frontend ci` |

- The repo has no CI yet. When a CI config exists, the CI config is the source
  of truth for these checks.
- On 2026-12-18 the format, lint and frontend build checks already failed on
  untouched code, and the repo had no tests. Add no new failure. Delete this
  bullet once the checks pass.
- The frontend has no test runner. Choosing one is my decision.
- The machine has podman, not docker.
- The engine needs a DBN file, and `*.dbn` is never committed. Tests build
  `MboMsg` values in code instead. Never buy or download market data: hand me
  the command.

## Quality

- Zero new warnings from any tool. An inline ignore needs a one-line reason.
- Fix the code, never the check. A hook asks me before an edit to the lint,
  format or TypeScript settings.
- `backend/.env` holds the database password. Read `backend/.env.example`
  instead.
- Before reporting done: every success criterion has a command you ran and a
  result you saw. `git diff --stat` matches the request. State what you assumed
  and what you left undone.

## Finding code

- `.claude/rules/code-graph.md` says how to ask the graphify code graph.
- A fresh clone has no graph. Install graphify, then build the graph with
  `.claude/hooks/graphify-refresh.sh manual`.
- Prefer `rg` for text search. Read only the files a task needs.
