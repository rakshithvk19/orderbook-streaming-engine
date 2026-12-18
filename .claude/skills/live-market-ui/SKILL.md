---
name: live-market-ui
description: Use before building or changing a screen in frontend/ that shows live data, such as the order book, trades, metrics or logs, or when planning the Bloomberg-style terminal look. Covers render rate, state for fast-changing data, stale and lost connections, dense layout, numbers, colour and keyboard use.
---

# Live market UI

The user wants a terminal in the style of Bloomberg: dense, fast and worked from
the keyboard. Layout, colours, fonts and shortcuts are the user's decisions, taken
on an options page. Never use Bloomberg's name, logo or screens.

## Fast data

- Keep the socket outside React, in one place per endpoint. Two components that
  show the book share one socket.
- Keep fast-changing data in an external store with narrow selectors, not in
  context and not in the top component's state. `zustand` is already in
  `frontend/package.json`.
  - Subscribe to the smallest value a component shows. A header that shows the
    spread must not render when level nine changes.
- Draw at most once per animation frame. When several messages arrive in one
  frame, draw only the newest snapshot.
- Give each row a stable key: the price for a book level, an id for a trade.
  Never the array index.
- Put a long list, such as the log, in a window that renders only the visible
  rows, or use `content-visibility: auto`. Cap what the browser keeps.
- Compute spread, mid, totals and depth bars during render. Never copy them into
  state with an effect.
- Add `memo` or `useMemo` only where the React profiler shows the cost.

## Truth on screen

- Stale data must look stale. Show the age of the last message, and change the
  whole panel when the feed stops, not only a small dot.
- Reconnect by itself, with a growing delay and a cap. After a reconnect, replace
  the state. Never merge old levels with new ones.
- Show loading, empty, disconnected and paused as four different states. A paused
  engine is not an empty book.
- Check the shape of every message before use. Count bad messages, and never draw
  them.
- One level on one side, an empty side and a crossed book must all render.

## Numbers

- Use `font-variant-numeric: tabular-nums`, right alignment and a fixed number of
  decimals per instrument, so digits don't jump.
- Format a price in one function, `frontend/src/utils/formatters.ts`. Keep the raw
  integer until then.
- Fix the column widths. A changing number must never move the layout.

## Dense layout

- Hairline borders and alignment separate panels. Card shadows, large radii and
  wide padding waste the space a terminal needs.
- Show hierarchy with weight and brightness, not with size alone.
- Flash a changed cell briefly, with `opacity` or `background-color` only. Never
  use `transition: all`. Turn flashes off under `prefers-reduced-motion`.
- Keep text at a contrast of at least 4.5 to 1, dim labels included.

## Colour and keyboard

- Bid and ask differ by position, label or sign as well as colour.
- Every action has a key, the key is shown on screen, and the focus ring is
  visible. Shortcuts stay silent while the user types in a field.
- Don't announce every tick to a screen reader. Put `aria-live="polite"` on the
  connection state only.

## Check

Run the page against a busy feed for a few minutes. Watch the React profiler, the
memory and the age of the last message. Then stop the backend, and check what the
screen says.
