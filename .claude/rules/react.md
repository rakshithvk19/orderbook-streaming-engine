---
paths:
  - "frontend/src/**/*.ts"
  - "frontend/src/**/*.tsx"
---
# React

1. Use an effect only to talk to something outside React: a socket, a timer, the DOM
   - Compute derived values during render
   - Put a reaction to a click in the click handler

2. Clean up everything an effect starts
   - Close the socket, clear the timer, abort the fetch
   - A late reply after the cleanup must not set state

3. List every value an effect reads in the dependency array
   - Never silence the lint rule without a one-line reason

4. Use the updater form when new state depends on old state: `setLogs((old) => ...)`

5. Treat network data as `unknown` until checked
   - `JSON.parse` and `res.json()` return unchecked data: check the shape before use
   - Check `res.ok`, because `fetch` does not fail on a 500 reply

6. Declare a wire type once, in `frontend/src/types`
   - Import the type. Never copy the interface into a hook

7. Never define a component inside another component: every render would remount the inner one

8. Load the `live-market-ui` skill before changing a screen with live data
