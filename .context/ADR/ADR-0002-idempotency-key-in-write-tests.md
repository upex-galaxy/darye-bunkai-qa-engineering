# ADR-0002 — Every mutating API call in a test carries a unique Idempotency-Key

- **Status:** Accepted (discovered 2026-12-16, confirmed by the owner 2026-12-16)
- **Date:** 2026-12-16
- **Deciders:** QA framework owner
- **Tags:** api, test-data, fixtures, idempotency, discovered
- **Supersedes:** —
- **Superseded by:** —

---

## Context

Discovered, not decided in this session: the target settled the write contract in `upex-bunkai-tms/.context/ADR/ADR-0002-idempotency-key-scoping.md`. The `Idempotency-Key` header is required on every mutating endpoint that adopts idempotency (400 `idempotency_key_required` when absent). The key is scoped to `(user_id, endpoint, key)` with a 24 h window. The same key with the same payload replays the stored response; the same key with a different payload returns 409; a request still in flight also returns 409. The UI generates one UUID per form session.

A test suite that hard-codes keys, or retries a failed write with the same key and a changed payload, hits 409 or silently receives a replayed response from an earlier run instead of creating data.

## Decision

We will generate a fresh UUID `Idempotency-Key` for every logical write in the API layer of the test framework, centrally in the base API class so no spec sets one by hand. A test that checks replay behaviour passes a key explicitly and states so. Retries inside the framework reuse the key only when the payload is identical.

Invariant: no literal or shared key in test code; replay and conflict cases are separate, named tests.

## Consequences

- **Positive:** isolated, repeatable test data; replay (same key, same payload) and conflict (same key, different payload) become deliberate test cases.
- **Negative / trade-offs:** a central key generator is one more framework responsibility; naive curl calls and Postman collections need the header too.
- **Neutral / follow-ups:** the list of endpoints that adopt idempotency should come from the OpenAPI spec once `api:sync` runs; the target defers server-derived fallback keys.

## Alternatives considered

- **Per-spec keys written by the test author** — rejected: easy to reuse a key by accident and hard to review.
- **Fixed keys per test name** — rejected: a re-run inside 24 h replays the earlier response and creates no data.

## References

- `upex-bunkai-tms/.context/ADR/ADR-0002-idempotency-key-scoping.md`
- `upex-bunkai-tms/lib/api/idempotency.ts`
- infra map section `nfr-reliability` (NFR-REL-002)
