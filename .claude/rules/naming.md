# Naming

1. Name the concept, not the container it lives in or the shape it happens to have

2. Use the word the project already has
   - Search the codebase for the concept before naming it
   - A synonym for an existing word splits one idea into two names
     - Example: `level` for the total size at one price, `order` for one resting order, `snapshot` for the top of the book

3. Reject container nouns
   - `Area`, `Environment`, `Platform`, `Context`, `State`, `Parts`, `Projection`, `Record`, `Manager`, `Attempt` and `Plan` describe a bag, not a thing
   - Exception: keep a library's own word when naming that library's surface (`MboMsg`, `Action` and `Side` mirror the `dbn` crate)

4. Don't use past-participle adjectives
   - Not `BufferedOrderBookService`
   - Name what the thing is: a client, a proxy, a cache

5. Say each thing once
   - No tautologies: not `LogBufferStorage`
   - No stutter: write `book.cancel(id)`, not `book.cancel_book_order(id)`
   - A file name doesn't repeat its folder: not `orderbook/orderbook_level.rs`

6. Give one concept one spelling
   - Not `remove`, `erase` and `delete` across three layers of the same operation

7. Make the name match the signature
   - A `serialise` that returns an object graph instead of a string is lying
   - An `Inspector` whose return value gets persisted is lying too

8. Keep names short
   - Cut every word the name doesn't need
   - Not `should_still_return_the_remaining_size_after_a_partial_cancel_message`
   - Write `partial_cancel_keeps_the_rest_of_the_order`
   - When I call a method, class or variable "too verbose", I mean the name, not the body

9. Name tests after the feature, in the user's words
   - Name test files and test functions after what the user or the book does, not the mechanism the code reuses
   - Not `recv_error_lagged_branch`
   - Write `book_keeps_updating_after_falling_behind`
   - Keep mechanism words only where the user sees them on screen

10. If the project's docs give naming conventions, follow those instead
