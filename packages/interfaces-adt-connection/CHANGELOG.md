# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [5.3.1] - 2026-12-01

### Added

- **`admitNotModified` on `IAbapRequestOptions`**, `true` or absent (`?: true |
  undefined`): `true` makes a `304 Not Modified` the caller's answer, with its
  headers and an empty body, instead of a refusal. Every other status keeps
  today's verdict, and every resend stays as it is. It is SAP's answer to a
  conditional read (`If-None-Match`), not a failure. A connection that does not
  know the flag ignores it until it is updated.

  Types and documentation only. An ordinary call that omits the flag compiles
  unchanged; code that enumerates `keyof IAbapRequestOptions` sees the new key,
  as it did for `rawText` in 5.3.0.

## [5.3.0] - 2026-11-22

### Added

- **`rawText` on `IAbapRequestOptions`**, `true` or absent (`?: true |
  undefined`): the answer body reaches the caller as the exact text SAP sent,
  with no parsing (JSON or otherwise) and no transformation. It takes effect
  only on a connector that supports it; a connection that does not know the flag
  ignores it until it is updated.

  What stays compatible: an ordinary call that omits `rawText` compiles
  unchanged. Code that reads the type's keys can see the new one; for example,
  an exhaustive `Record<keyof IAbapRequestOptions, …>` that omits `rawText` now
  fails (TS2741), and a conditional type on `keyof IAbapRequestOptions` can
  change its result. Because the flag is typed `true`, a request variable that
  already carries `rawText: false` now fails too (TS2322 on assignment, TS2345
  when passed to `makeAdtRequest`). This is still a minor release, because the
  property was never declared.

## [5.2.0] - 2026-11-21

### Added

- **Three request flags on `IAbapRequestOptions`**, each `true` or absent
  (`?: true | undefined`):
  - `noLog` keeps the request and its answer out of every log the connection
    and the server's wrapper write;
  - `noResend` makes the first failure the caller's answer: the CSRF recovery,
    the resend after a credential renewal and the dead-pooled-socket resend are
    gated, and a redirect from SAP's ADT endpoint is returned, not followed;
  - `stateless` sends the request stateless on HTTP and RFC whatever the
    connection's session mode, and wins over a `x-sap-adt-sessiontype:
    stateful` header.

  A caller that sets none of these properties compiles unchanged. A request
  variable that already carries one of them as `false` (`stateless: false`,
  `noLog: false`, `noResend: false`) now fails with TS2322; this is still a
  minor release, because these properties were never declared. A connection
  that does not know a flag ignores it until it is updated to the version that
  honours it.

## [5.1.0] - 2026-11-14

### Added

- **Optional, typed members of `IAbapConnection`** — what a full connector has
  beyond the five members every connection meets, each with the signature the
  connector declares:
  - `disconnect?(): Promise<void>`
  - `flushGoodbye?(timeoutMs?: number): Promise<void>`
  - `isConnected?(): boolean`
  - `beginCriticalSection?(): void`, `endCriticalSection?(): void`
  - `getSessionMode?(): 'stateful' | 'stateless'` (the connector's name) and
    `getSessionType?(): 'stateful' | 'stateless'` (a batch recorder's)
  - `sessionCookies?(): string | null`
  - `getConfig?(): IAbapConnectionConfig`

  A holder of an `IAbapConnection` calls one with `?.`
  (`connection.disconnect?.()`) and needs no detection at run time; a
  connection may lack any of them. Where a capability atom declares the same
  member (`ISessionLifecycleAware`, `ICriticalSection`), the two are identical,
  and a consumer that needs the member present still narrows to the atom.
- **`IAbapConnectionConfig`** — what `getConfig()` answers:
  `readonly connectionType?: 'http' | 'rfc' | undefined`, the transport alone.
  Declared here because this package depends on `interfaces-network` alone; a
  connector's own configuration, wider than this, is assignable to it.

Nothing a 5.0.0 caller writes changes, and an implementer that has none of
these members, or has them with these signatures, conforms as before
(`AbstractAbapConnection` of `@mcp-abap-adt/connection` 25.0.0 and
`AdtBatchConnection` of `@mcp-abap-adt/adt-clients` do). **One that has a
member of one of these names with another signature no longer conforms** —
say, an `isConnected` that answers something other than a boolean, or a
`getConfig` whose answer's `connectionType` is not `'http'` or `'rfc'`
(`src/__typechecks__/optionalMembers.ts`). Released as a minor: an added
optional member is additive for every caller and every implementer that does
not already use the name for something else.

## [5.0.0] - 2026-11-12

### Changed (breaking)

- **`IAbapConnection.makeAdtRequest(options: IAbapRequestOptions): Promise<IAdtWireResponse>`**
  — the type parameters `<T = unknown, D = unknown>` are gone. The answer's
  `data` is `unknown`, and the caller reads it. A caller that chose `T` made
  every connection that records or forwards a request assert one, since
  nothing such a connection holds is a `T` the caller picked; a non-generic
  connection could not satisfy the interface at all.
  `IAdtWireResponse<T = unknown, D = unknown>` itself is unchanged and stays
  generic, for a caller that types an answer it has read.

Who is affected, each direction checked with the compiler
(`src/__typechecks__/nonGenericRequest.ts`):

- **A caller that passes type arguments** — `makeAdtRequest<string>(…)` — no
  longer compiles. Nothing else a caller writes changes.
- **An implementer** that keeps its own `<T, D>` still conforms: a generic
  method is assignable to the non-generic member. One that answers
  `IAdtWireResponse` without type parameters conforms now, and needs no
  assertion.
- **A package whose public signatures take an `IAbapConnection`** and that
  wants a non-generic connection handed to it names this major: a non-generic
  connection is not assignable to 4.x's generic interface.

### Migrating to 5.0.0

See [`MIGRATION-5.0.md`](MIGRATION-5.0.md).

## [4.2.0] - 2026-11-12

### Added

- **`sessionLost` on `IAdtWireResponse` and on `IAbapConnectionError`** —
  `readonly sessionLost?: AdtSessionLoss | undefined`. Present on the answer of a
  stateless request whose answer showed the SAP session replaced: on the
  response it resolves, or on SAP's refusal it rejects. The answer is SAP's, as
  it came; the connection's session is gone with it. A consumer reads the field,
  attributable to that one request, never a message. `code` is unchanged by it.
- **`AdtSessionLoss`** — the field's type,
  `typeof ADT_SESSION_ERROR.SESSION_REPLACED`: the loss is named by the existing
  code and by that code alone.

Nothing a 4.1.0 consumer or implementer does changes: the field is optional, and
no existing name, type or constant moved.

## [4.1.0] - 2026-11-11

### Added

- **`IAbapConnectionError`** — the error a connection throws, as a consumer
  reads it: `readonly code?: string | undefined` (a session error code from
  `ADT_SESSION_ERROR`, or a Node network code — unchanged) and
  `readonly rfc?: IRfcErrorInfo | undefined`. A connection throws an `Error`
  carrying these fields; a consumer narrows a caught value to the type and
  reads which failure it was from a field, never from the message.
- **`IRfcErrorInfo`** — what the SAP NetWeaver RFC SDK said about a failed
  call: `key` (the SDK's free-text error key), `group` (`RFC_ERROR_GROUP`, a
  number), `code` (`RFC_RC`, a number) and `codeString`, the return code's
  name. No message and no ABAP message variables. All fields readonly.
- **`RFC_RCS` / `RfcReturnCodeName`** — the SDK's 34 `RFC_RC` names, in the
  header's order (index = numeric code), and their union: the type of
  `codeString`, so `rfc.codeString === 'RFC_CLOSED'` is checked by the
  compiler.

Nothing a 4.0.0 consumer or implementer does changes: every field is optional,
and no existing name, type or constant moved.

## [4.0.0] - 2026-11-08

### Changed (breaking)

- **`IAbapConnection.getBaseUrl(): Promise<string | undefined>`** — was
  `Promise<string>`. It answers the system's HTTP origin, or `undefined` for a
  connection that has none: an RFC connection, whose destination states an RFC
  address and no URL (`@mcp-abap-adt/interfaces-auth-sap` 4.0.0). The absence is
  in the type, so a caller cannot read a URL that is not there.

### Migrating to 4.0.0

- **A caller narrows the answer** before using it as a string:
  `const url = await connection.getBaseUrl(); if (url !== undefined) { … }`.
  Code that builds an absolute URL on it decides what to do without one — over
  RFC a request carries a path, and no origin is invented.
- **An implementer** that answers a string still conforms; nothing to do. One
  that has no URL answers `undefined` instead of `''` or a made-up origin.

## [3.0.0] - 2026-10-12

### Removed (breaking)

- **`IAbapRequestOptions.signal`, `ADT_REQUEST_ERROR` and `AdtRequestErrorCode`**
  (added in 2.1.0). A per-request signal has no use against ADT: ABAP neither
  cancels a request that reached it nor rolls back across requests, a
  connection is never shared between threads, and a session closed with a
  logoff releases its locks — measured on premise (BASIS 816, 2026-10-12),
  including a logoff sent while a long request still ran in the same session:
  SAP queued it and the lock was gone afterwards. What a consumer needs at its
  end is the connection's logoff, not a signal.

### Migrating from 2.1

Drop `signal` from request options and any match on `ADT_REQUEST_ERROR`. Code
written for 2.0 compiles unchanged.

## [2.1.0] - 2026-10-12

### Added

- **`IAbapRequestOptions.signal?: AbortSignal | undefined`** — the caller no
  longer needs this request. A connection honouring it sends nothing more of
  the request once the signal has aborted: not the request, if it has not left
  yet, and no resend (a CSRF retry, a reconnect). A request already on the wire
  is not recalled — the server may still act on it. Optional: every request
  written for 2.0.0 compiles unchanged, and a connection that ignores the
  field still satisfies `IAbapConnection`.
- **`ADT_REQUEST_ERROR` / `AdtRequestErrorCode`** — what such a request fails
  with: `ADT_REQUEST_ERROR.ABORTED` (`'ADT_REQUEST_ABORTED'`), as the thrown
  error's `code`. Match on the code, not on a message.

## [2.0.0] - 2026-10-05

### Changed (breaking)

- **An answer whose types the caller did not name is `unknown`, not `any`.**
  `IAdtWireResponse<T = unknown, D = unknown>` and
  `IAbapConnection.makeAdtRequest<T = unknown, D = unknown>` — both were
  `= any`. Code that reads `answer.data.someField` without naming the type
  compiled against anything, a typo included; now it does not compile until
  the type is named or checked. The same holds for every type that names
  `IAdtWireResponse` without type arguments, in this package and in
  `@mcp-abap-adt/interfaces-adt` (13.0.0). Names, fields and runtime are
  unchanged.

### Migrating from 1.x

A consumer on 1.x does one of these where the compiler now reports an error:

- **Name the type** the request answers, when it is known:
  `connection.makeAdtRequest<string>(options)`, or
  `IAdtWireResponse<string>` for a stored answer.
- **Narrow `unknown`** where the shape is checked at run time anyway:
  `typeof answer.data === 'string'`, or a type guard for an object, before
  reading a field. `data && typeof data === 'object'` narrows to `object`,
  which has no fields: use `'systemID' in data` or a guard.
- **A stub or mock of `makeAdtRequest`** that returns a fixed shape is no
  longer assignable to the generic signature (with `any` it was): declare it
  generic, `async <T = unknown, D = unknown>(options) => ({ … data: body as T … })`,
  or annotate its return as `Promise<IAdtWireResponse<any, any>>` in the test.

Measured before release, with this package's 2.0.0 declarations overlaid on a
copy of each consumer (`tsc --noEmit`, nothing changed in those repositories):
`@mcp-abap-adt/connection` 0 new errors; `adt-clients` 8 — 5 in
`src/utils/systemInfo.ts` (fields read off an `object`), 3 in unit-test stubs
of `makeAdtRequest`; `mcp-abap-adt` 1, a test helper's `makeAdtRequest` stub.

### Changed

- **Built under a stricter compiler and lint**: the repository's base
  `tsconfig` adds `noImplicitReturns`, `noFallthroughCasesInSwitch`,
  `noImplicitOverride`, `noUncheckedIndexedAccess` and
  `exactOptionalPropertyTypes`; lint fails on a warning and on any `any`.
  A new compile-only check (`__typechecks__/wireDefaults.ts`) holds the
  `unknown` defaults.

## [1.0.1] - 2026-10-02

### Changed

- **Built from its own install.** The repository's packages are no longer npm
  workspaces (#116): this package builds and type-checks against its
  `@mcp-abap-adt/*` dependencies as published on the npm registry, never
  against a sibling's source, and carries its own `typescript` and
  `@types/node` as devDependencies. Its contract, its `dependencies` and the
  files it ships are unchanged — nothing to do for a consumer.

## [1.0.0] - 2026-09-26

### Added

- The ABAP connection contract, moved unchanged from
  `@mcp-abap-adt/interfaces-adt` 10.0.0 (`src/connection/`): `IAbapConnection`,
  `IAdtWireResponse`, `IAbapRequestOptions`, `ISessionLifecycleAware`,
  `ICriticalSection`, `IRequestProfiling`, `IDeferredResponseConnection`,
  `ADT_SESSION_ERROR`, `AdtSessionErrorCode`, `ITimeoutConfig`. Same names,
  same shapes; only the package changed. Decision 38.
