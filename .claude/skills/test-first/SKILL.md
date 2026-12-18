---
name: test-first
description: Use before writing or changing a test, and before fixing a bug. Covers writing the failing test first, proving the test fails for the right reason, testing through the public entry point, fakes instead of module mocks, and running tests narrowly. Not for running an existing suite to check a change, which is the tester agent's job.
---

# Test first

## Tests in this repo

- The backend is one binary crate with no library target, so a file in
  `backend/tests/` can't import the code. Put Rust tests in a
  `#[cfg(test)] mod tests` block at the end of the file under test, and call the
  functions that other modules call.
- Feed the code `MboMsg` values built in the test. Never depend on a DBN file, a
  live database or a paid feed.
  - Share one small builder for `MboMsg` once a second test file needs one.
- Cover the order book with short message sequences, then compare the whole book:
  each level equals the sum of its resting orders. The awkward cases:
  - a partial cancel, and a cancel or a modify for an unknown order
  - a modify that changes the price, the size or both
  - a clear with no side
  - a trade and a fill, which must leave the book alone
- A property test suits the book well: random message sequences, checked against a
  simple slow book that only keeps a list of orders. The `proptest` crate is a new
  dependency, so put the choice under **Needs decision**.
- Test a lagging receiver with a tiny channel, not with a sleep. For anything that
  waits on time, use Tokio's paused clock, which needs the `test-util` feature.
  Adding the feature is a dependency change, so say so.
- Bind a test server to port 0, so two tests never fight for a port.
- The frontend has no test runner. When a step needs a frontend test, record the
  choice of runner under **Needs decision**. Until then the type check and the
  lint are the only frontend checks, and neither one is a test.
- A benchmark is not a test. A performance change needs both: tests that hold the
  behaviour still, and a `--release` measurement before and after.

## The order of work

1. Write the failing test before the code
   - A bug fix starts with a regression test that reproduces the bug
   - A new behaviour starts with a test for that behaviour
   - Change no production code until the test exists and fails

2. Prove the test fails for the right reason
   - Run the new test and read the failure
   - The failure must be an assertion about the missing behaviour
     - Not a compile error, a typo, a missing fixture or a timeout
     - A function that doesn't exist yet gets a signature with a `todo!()` body first, then an assertion that can fail
   - Quote the failure word for word when you report the test
   - In `/fix` and `/feature`, stop here: I sign off the failing tests before any production code changes

3. Test behaviour through the public entry point
   - Call the code the way the code's callers do, and assert on what a caller can see
   - Never assert on private functions, internal state or the shape of the source files
   - User-facing behaviour gets an end-to-end test where the project has end-to-end tests, not only a unit test

4. Use fakes, never module mocks
   - Never replace an import to test a unit: no `vi.mock`, `jest.mock` or the like
   - A unit that can only be tested by replacing an import is missing an injection seam
     - Add the seam with no change in behaviour, say so, and pass a fake through the seam
   - Fake only the edges: network, clock, database, the DBN file and other external services

5. Never weaken a signed-off test
   - Never edit a signed-off test to make the test pass
   - Never drop or loosen an assertion
   - When a signed-off test looks wrong, stop and record the problem under **Needs decision**

6. Name tests after the feature
   - Follow item 9 of the naming rule: a test name says what the book or the user sees, such as `partial_cancel_keeps_the_rest_of_the_order`

7. Run tests narrowly
   - `cargo test --manifest-path backend/Cargo.toml orderbook::book` runs one module's tests
   - `0 passed` means the filter matched nothing, so nothing was checked
   - Run only the test files you wrote or changed, plus the tests next to the code you changed
   - Report each run with the command and the result you saw
