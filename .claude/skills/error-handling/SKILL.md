---
name: error-handling
description: Error-handling rules for this portfolio site, especially the AI chat (app/api/chat route, streaming, chat UI with useChat). Use whenever writing or reviewing code that can fail - API routes, model calls, fetch requests, streaming responses, or UI that shows loading and error states.
---

# Error-handling rules

The chat depends on things outside our control: the visitor's network, the AI Gateway, the free credit, the model.
Something will fail sometimes. The goal: the visitor always sees a calm, clear message and a way forward, and we can find out what happened from the server logs.

Use together with the `security` skill: error messages must never leak internals.

## 1. One error shape from the API

Every error response from `app/api/` is JSON with the same shape and the right status code:

```json
{ "error": "Short message a visitor can read" }
```

| Situation                                                                                | Status | Message to the visitor                                         |
| ---------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------- |
| Body is not valid JSON, too large, or fails validation (shape, role, assistant length)   | `400`  | "Your message could not be sent. Please try again."            |
| The visitor's own (last `user`) message is too long                                      | `400`  | "That message is too long. Please keep it under N characters." |
| Rate limit hit                                                                           | `429`  | "Too many messages. Please wait a minute and try again."       |
| A variable we added ourselves is missing, or the rate limiter itself fails               | `503`  | "The chat is resting right now. Please try again later."       |
| Anything else unexpected before streaming starts                                         | `500`  | "Something went wrong. Please try again."                      |
| AI Gateway or model fails, credit used up, auth fails (arrives during streaming, see §2) | stream | "The chat is resting right now. Please try again later."       |

- Keep these messages in one constants module (e.g. `lib/chat-errors.ts`), not as strings scattered in the code. The module holds only visitor-facing text, so the client may import it too (it must not import `server-only` modules).
- Build the "too long" message from the same constant the validator uses for the `user` limit, so N is never out of date. Use it only for the visitor's own message; an over-long `assistant` message or an over-size body means the history was tampered with or grew too big, so it gets the generic `400` message.
- `429` responses include a `Retry-After` header (seconds).
- Never send `error.message`, a stack trace, the provider's raw error or the model name to the client.

## 2. Server: catch, log, answer

- Parse the body inside `try`; a `request.json()` failure is a `400`, not a crash.
- Validate before calling the model, and return early with the matching status.
- Validation must accept every history our own chat UI can produce, including after a failure: an answer stopped or failed before any text (empty, or only `step-start`), answers with `reasoning` or source parts, and the longest answer `maxOutputTokens` allows. Otherwise one failure turns into a `400` on every later message.
- The history sent to the model starts with a `user` message and has no empty messages: drop empty `assistant` messages, and after keeping only the last N, drop a leading `assistant` message. Providers reject these, and the error only shows up mid-stream as the "resting" message.
- Never check the AI Gateway's auth variables by hand (`VERCEL_OIDC_TOKEN`, `AI_GATEWAY_API_KEY`). Locally the token comes from `vc env pull`, but on Vercel it is provided per request and is not in `process.env`, so such a check would answer `503` to every visitor in production. The SDK authenticates on its own; an auth failure arrives in the stream and is handled by `onError` like any other model error.
- Only variables we add ourselves (none yet) are checked before calling the model; a missing one is a `503` JSON response.
- `streamText` returns at once and does not throw when the gateway or model fails: those errors (credit used up, auth, network, model errors) arrive later, inside the stream, after the `200` status was already sent. A `try/catch` around `streamText` does not catch them, so do not promise a `503` for them.
- Handle stream errors with `onError`: pass `onError` to `streamText` to log them, and pass `onError` to `toUIMessageStreamResponse` that returns a visitor message from the constants module (the "resting" message), never the original error.
- Keep a `try/catch` around the whole handler for anything that does throw synchronously; it answers `500` with the generic message.
- Log with `console.error` and a short tag, e.g. `console.error("[chat] model call failed", { status, name })`. Log the error type and status, never secrets, tokens or full conversation text. A failed model call also logs the gateway's message, shortened and with key-like strings hidden, so the reason (e.g. a model outside the free credit) is visible; other errors do not, since their message can quote what the visitor sent.
- Never swallow an error silently: an empty `catch {}` is not allowed. Every `catch` either handles the error (logs it and returns a response) or logs and rethrows.

## 3. Client: always show a state

The chat UI built with `useChat` must handle every `status`:

- `submitted` / `streaming`: show a typing indicator and disable the send button so the same message is not sent twice. Offer a stop button while streaming (`stop()`).
- `error`: show the error message next to the conversation, plus a "Try again" button that calls `regenerate()`. Keep the visitor's earlier messages on screen.
- `ready`: input is enabled again; keep focus in the input.
- Clear the input when `sendMessage` is called. `useChat` adds the visitor's message to `messages` right away, so it is not lost if sending fails, and "Try again" (`regenerate()`) resends it. Do not also leave the text in the input, or the visitor can send it a second time.
- Which message to show: `useChat` puts the response body (for a JSON error, the `{ "error": ... }` text) or the stream's `onError` text into `error.message`. Show it only if, after parsing, it exactly matches one of the messages in the constants module; otherwise show the generic message. This way the visitor sees "too long" or "too many messages" and can act on it, and nothing unexpected ever reaches the screen.
- For a `400` "too long" error, "Try again" would resend the same message: let the visitor edit instead (put the text back in the input and remove the rejected message from `messages` with `setMessages`).
- Log the details with `console.error` in development only.

## 4. Fail safe, not open

- If a variable we added ourselves is missing, the route answers `503` and logs which variable name is missing (never its value). It does not fall back to another model or key.
- If the rate limiter itself fails, log it and answer `503`. Do not let the request through: a limiter that can be made to fail must not turn into no limit at all.
- A failure in the chat never breaks the rest of the page. Wrap the chat widget in a React error boundary (a client `ErrorBoundary` component around the widget, not the route's `error.tsx`) that shows a small fallback such as "The chat is unavailable right now". `try/catch` does not catch render errors.

## 5. Test the failure paths

For each route, tests cover at least, each with one exact status:

- invalid JSON -> `400`
- body over the size limit -> `400`
- validation failure (missing `messages`, a `system` role, a non-text part on a `user` message, an over-long `assistant` message) -> `400` with the generic message
- histories the UI can produce are accepted (`200`): an empty failed answer, `reasoning` / source parts, an answer near the output limit; and what reaches the mocked model starts with `user` and has no empty message
- the visitor's message too long -> `400` with the "too long" message
- missing variable we added ourselves -> `503` (only once such a variable exists; never test for the Gateway's auth variables)
- rate limit -> `429` with `Retry-After`
- rate limiter throws -> `503`
- model fails during streaming (the mock's stream errors, it does not throw from `streamText`) -> the stream carries the "resting" message, and the response does not contain the original error text
- unexpected synchronous error -> `500` with the generic message

Mock the model call in tests; tests never call the real AI Gateway.

## Checklist before finishing a change

- [ ] Every error response is `{ "error": string }` with the correct status code.
- [ ] Visitor messages come from one constants module and reveal nothing internal.
- [ ] No empty `catch`; server errors are logged with a tag and without secrets.
- [ ] Stream errors are handled with `onError`, not with `try/catch` around `streamText`.
- [ ] The rate limiter fails closed (`503`).
- [ ] No hand-written check of `VERCEL_OIDC_TOKEN` or `AI_GATEWAY_API_KEY`.
- [ ] The UI handles `submitted`, `streaming`, `error` and `ready`, shows only known messages, and offers "Try again".
- [ ] The chat widget sits inside an error boundary.
- [ ] Failure paths have tests, with the model mocked.
