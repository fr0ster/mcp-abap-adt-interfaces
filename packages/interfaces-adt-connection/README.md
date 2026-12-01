# @mcp-abap-adt/interfaces-adt-connection
[![Stand With Ukraine](https://raw.githubusercontent.com/vshymanskyy/StandWithUkraine/main/badges/StandWithUkraine.svg)](https://stand-with-ukraine.pp.ua)

The ABAP connection contract: what an ADT request is sent through, and what
comes back off the wire. Types and two constants; no implementation.

```bash
npm install @mcp-abap-adt/interfaces-adt-connection
```

| symbol | what it is |
|---|---|
| `IAbapConnection` | a connection an ADT request is made through: `makeAdtRequest(options): Promise<IAdtWireResponse>` (no type parameters since 5.0.0), `connect()`, the session id and type. Since 4.0.0 `getBaseUrl()` answers `Promise<string \| undefined>`: `undefined` for a connection with no HTTP origin (RFC), so a caller narrows before using it — see the CHANGELOG's migration note |
| optional members of `IAbapConnection` | what a full connector has beyond the five required members, each with the connector's signature: `disconnect?()`, `flushGoodbye?(timeoutMs?)`, `isConnected?()`, `beginCriticalSection?()` / `endCriticalSection?()`, `getSessionMode?()` / `getSessionType?()`, `sessionCookies?()`, `getConfig?()`. A connection may lack any of them, so a caller calls one with `?.` (`connection.disconnect?.()`); a consumer that needs one present narrows to its capability atom. Since 5.1.0 |
| `IAbapConnectionConfig` | what `getConfig()` answers: `connectionType?: 'http' \| 'rfc'`, the transport alone; a connector's own, wider configuration is assignable to it. Since 5.1.0 |
| `IAbapRequestOptions` | what one request carries. Since 5.2.0 three optional flags, since 5.3.0 a fourth and since 5.3.1 a fifth, each `true` or absent: `noLog` (nothing of the request or its answer is logged), `noResend` (every replay is gated: the CSRF recovery, the resend after credential renewal, the dead-pooled-socket resend; a redirect from SAP's ADT endpoint is returned, not followed) `stateless` (the request goes stateless whatever the session mode and wins over a stateful session-type header) `rawText` (the answer body reaches the caller as the exact text SAP sent, with no parsing and no transformation) and `admitNotModified` (a `304 Not Modified` is the caller's answer, with its headers and an empty body, instead of a refusal; every other status keeps its verdict and every resend stays as it is). A flag takes effect only on a connector that supports it |
| `IAdtWireResponse` | the answer as it came off the wire — extends `IHttpWireResponse` from `interfaces-network` with the headers ADT sends. Its `data` is `unknown` (since 2.0.0; it was `any`), and since 5.0.0 `makeAdtRequest` takes no type arguments: a caller reads `data` and narrows it — see [`MIGRATION-5.0.md`](MIGRATION-5.0.md). Since 4.2.0 it may carry `sessionLost` (below) |
| `ISessionLifecycleAware`, `ICriticalSection`, `IRequestProfiling`, `IDeferredResponseConnection` | the connection's capability atoms — a connection honours the ones it can |
| `ADT_SESSION_ERROR` / `AdtSessionErrorCode` | what a session failure is called |
| `AdtSessionLoss` | the type of `sessionLost` on `IAdtWireResponse` and on `IAbapConnectionError`: present when the answer of a stateless request showed the SAP session replaced. The answer is SAP's, as it came; the connection's session is gone with it, so a new session is a new connection. `code` is unchanged by it. Since 4.2.0 |
| `IAbapConnectionError` | the error a connection throws, as a consumer reads it: `code` — a session error code or a Node network code — and, for a failed RFC call, `rfc`. Narrow a caught value to it; never read the message. Since 4.1.0 |
| `IRfcErrorInfo`, `RFC_RCS` / `RfcReturnCodeName` | what the RFC SDK said about a failed call: `key` (free text), `group` and `code` (numbers), `codeString` — the return code's name, one of the SDK's `RFC_RC` names. Since 4.1.0 |
| `ITimeoutConfig` | the deadlines a caller gives a connection: `default`, `csrf`, `long` |

A caught value is `unknown`: the consumer narrows it with its own check (it comes from outside
the type system) and then reads it by this type, never by a cast:

```typescript
function closedByPartner(error: IAbapConnectionError): boolean {
  return error.rfc?.codeString === 'RFC_CLOSED';
}
```

A stateless request whose answer showed the SAP session replaced resolves or rejects with SAP's
answer, and says so on that answer (since 4.2.0):

```typescript
function sessionWasLost(answer: IAdtWireResponse | IAbapConnectionError): boolean {
  return answer.sessionLost === ADT_SESSION_ERROR.SESSION_REPLACED;
}
```

## Why this package exists

**It moves on its own schedule.** These four files were
`interfaces-adt/src/connection/` until `interfaces-adt` 11.0.0. The object
contracts beside them had three majors in one day — 9, 10 and 11 — and none
touched the connection; yet every one of them made the connector
(`@mcp-abap-adt/connection`) either release to follow or install a second copy
of the contract beside `adt-clients`. Two copies of one interface do not compare
equal in TypeScript, so that shows up as errors that read as impossible.

The subject is still ADT — `makeAdtRequest`, the stateful session, CSRF — so it
does not belong in `interfaces-network`, whose rule is that nothing there is
ADT-specific (decision 35). What separated it is the release rate (decision 38
in the repository's `docs/architecture/DECISIONS.md`).

## Who depends on it

- **A connector** — the implementation of `IAbapConnection` — depends on this
  alone, and no longer on the object contracts.
- **`@mcp-abap-adt/interfaces-adt`** stands on it: its strategies are handed an
  `IAdtWireResponse`. It does **not** re-export these names; import them from
  here (decision 34).

Depends on `@mcp-abap-adt/interfaces-network`, and nothing else.

## Licence

`LGPL-3.0-only`.
