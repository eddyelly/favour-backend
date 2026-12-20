# API conventions

## Base URL and versioning

All endpoints begin with `/api/v1`.

## Documentation

Interactive Scalar documentation is served at `/api/docs` while the API is running. The raw OpenAPI document is available at `/api/v1/openapi.json`. Every implemented endpoint must be added to `server/src/docs/openapi.ts` in the same change.

## Test layers

- Vitest: unit and service tests.
- Supertest: Express request/response integration tests.
- Playwright: browser-level critical workflow tests.
- GitHub Actions: required quality gate before merge.

## Test locations

- `server/tests/unit/`: isolated service and utility tests.
- `server/tests/integration/`: HTTP/API tests using Supertest.
- `client/tests/e2e/`: browser workflows using Playwright.
- `client/tests/verification/`: legacy structural verification checks.

## Responses

Successful responses return JSON. Errors use this shape:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Route not found"
  }
}
```

## Safety requirements

- Validate request bodies with Zod before business logic runs.
- Enforce authorization on the server, never only in the client.
- Scope every school record by `schoolId`.
- Write audit events for financial, approval, student-record, and role changes.
- Do not expose password hashes, tokens, or database URLs in responses or logs.
