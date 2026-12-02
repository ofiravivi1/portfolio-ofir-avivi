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

| Situation                                             | Status | Message to the visitor                                         |
| ----------------------------------------------------- | ------ | -------------------------------------------------------------- |
| Body is not valid JSON or fails validation            | `400`  | "Your message could not be sent. Please try again."            |
| Message too long                                      | `400`  | "That message is too long. Please keep it under N characters." |
| Rate limit hit                                        | `429`  | "Too many messages. Please wait a minute and try again."       |
| AI Gateway or model fails, credit used up, auth fails | `503`  | "The chat is resting right now. Please try again later."       |
| Anything else unexpected                              | `500`  | "Something went wrong. Please try again."                      |

- Keep these messages in one place (one constants object), not as strings scattered in the code.
- `429` responses include a `Retry-After` header (seconds).
- Never send `error.message`, a stack trace, the provider's raw error or the model name to the client.

## 2. Server: catch, log, answer

- Parse the body inside `try`; a `request.json()` failure is a `400`, not a crash.
- Validate before calling the model, and return early with the matching status.
- Wrap the model call so a failure before streaming starts becomes a `503`/`500` JSON response.
- Errors during streaming do not throw to the route. Pass `onError` to `streamText` to log them, and pass `onError` to `toUIMessageStreamResponse` that returns only a generic visitor message.
- Log with `console.error` and a short tag, e.g. `console.error("[chat] model call failed", { status, name })`. Log the error type and status, never secrets, tokens or full conversation text.
- Never swallow an error silently: an empty `catch {}` is not allowed. Every `catch` either handles the error (returns a response) or logs and rethrows.

## 3. Client: always show a state

The chat UI built with `useChat` must handle every `status`:

- `submitted` / `streaming`: show a typing indicator and disable the send button so the same message is not sent twice. Offer a stop button while streaming (`stop()`).
- `error`: show the generic message next to the conversation, plus a "Try again" button that calls `regenerate()`. Keep the visitor's earlier messages on screen.
- `ready`: input is enabled again; keep focus in the input.
- Clear the input only after the message was accepted for sending; if sending fails, the visitor's text is not lost.
- Show `error` to the visitor only as the generic message; log the details with `console.error` in development only.

## 4. Fail safe, not open

- If a required environment variable is missing, the route answers `503` and logs which variable name is missing (never its value). It does not fall back to another model or key.
- If the rate limiter itself fails, log it and allow the request only if the other caps (message count, length, `maxOutputTokens`) still apply.
- A failure in the chat never breaks the rest of the page: the chat widget catches its own errors and the portfolio keeps working.

## 5. Test the failure paths

For each route, tests cover at least:

- invalid JSON -> `400`
- validation failure -> `400`
- rate limit -> `429` with `Retry-After`
- model throws -> `503` or `500` with the generic message, and the response does not contain the original error text

Mock the model call in tests; tests never call the real AI Gateway.

## Checklist before finishing a change

- [ ] Every error response is `{ "error": string }` with the correct status code.
- [ ] Visitor messages come from one constants object and reveal nothing internal.
- [ ] No empty `catch`; server errors are logged with a tag and without secrets.
- [ ] Streaming errors are handled with `onError`.
- [ ] The UI handles `submitted`, `streaming`, `error` and `ready`, and offers "Try again".
- [ ] Failure paths have tests, with the model mocked.
