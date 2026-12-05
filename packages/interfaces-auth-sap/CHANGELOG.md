# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [4.1.0] - 2026-12-05

### Added

- **`ISapHttpConfig.language`: the logon language of an HTTP destination.**
  `language?: string` replaces `language?: never`. It is sent as the
  `sap-language` header on every request: the two-letter ISO code (`EN`, `DE`),
  passed as it is; a one-letter key does not switch the language. Absent:
  nothing is sent, and SAP answers in the user's own language.
  `ISapRfcLogon.language: string` is unchanged (required on RFC). An added
  optional field; types and documentation, no logic.

## [4.0.0] - 2026-11-08

### Changed (breaking)

- **`ISapConfig` is a union by connection type**: `ISapHttpConfig | ISapRfcConfig`.
  - **HTTP** (`ISapHttpConfig`): `connectionType` is `'http'` or absent, `url` is
    required, `client` optional, and no RFC key (`ashost`, `sysnr`, `mshost`,
    `msserv`, `sysid`, `group`, `saprouter`, `language`) may be stated. An HTTP
    literal written for 3.x compiles unchanged unless it states `saprouter` or a
    message-server key.
  - **RFC** (`ISapRfcConfig`): `connectionType: 'rfc'`, `client` and `language`
    required, `saprouter` optional, no `url` — and exactly one complete address:
    an application server (`ISapRfcApplicationServer`: `ashost` + `sysnr`) or a
    message server (`ISapRfcMessageServer`: `mshost` + `group`, its service named
    by `msserv`, `sysid` or both). Nothing of an RFC address is derived from a
    URL any more.
  - `connectionType === 'rfc'` narrows to `ISapRfcConfig`; anything else to
    `ISapHttpConfig`.
  - The authentication fields (`authType`, the credential, certificate,
    Kerberos, SNC and UAA fields) are common to both shapes, in `ISapConfigBase`.
    `ICertificateMaterialLoader.load` keeps taking `ISapConfig`.

### Added

- **`ashost`, `sysnr`, `language`** — new, RFC only. The names are the SAP NW RFC
  SDK's, except `language` (the SDK's `lang`), the name `IConnectionConfig` and
  `SAP_LANGUAGE` use.
- **Exported beside `ISapConfig`:** `ISapConfigBase`, `ISapHttpConfig`,
  `ISapRfcLogon`, `ISapRfcApplicationServer`, `ISapRfcMessageServer`,
  `ISapRfcConfig`.
- `__typechecks__/rfcAddressTypes.ts` holds every shape and refusal, checked with
  `exactOptionalPropertyTypes` on (`tsconfig.json`) and off
  (`tsconfig.typecheck-loose.json`).

### Migrating to 4.0.0

- **Narrow on `connectionType` before using `url` as a string.** On the
  unnarrowed `ISapConfig`, `config.url` compiles but reads `string | undefined`
  (RFC declares it `url?: never`); only on an `ISapHttpConfig` is it a definite
  `string`: `if (config.connectionType === 'rfc') { … } else { config.url }`.
- **`ISapConfig` is a union type alias, not an interface**, so
  `interface X extends ISapConfig {}` no longer compiles. Extend the branch you
  mean — `ISapHttpConfig` or `ISapRfcApplicationServer` — or intersect in a type
  alias: `type X = ISapConfig & { … }` (also the way for
  `ISapRfcMessageServer`, itself an intersection).
- **An RFC config states `client`, `language` and one address**, and no `url`:
  `{ connectionType: 'rfc', client: '100', language: 'EN', ashost: 'sap.example.com', sysnr: '00', … }`
  or `{ connectionType: 'rfc', client, language, mshost, msserv /* and/or sysid */, group, … }`.
  A 3.x RFC config that gave its host and system number through `url`
  (`http://host:80NN`) states `ashost: 'host'` and `sysnr: 'NN'` instead.
- **`saprouter` and `language` are RFC only**: an HTTP config that stated
  `saprouter` (no HTTP wire read it) removes it.
- **Build a config inside the branch that knows its wire**, as a literal of that
  shape. Omit a key that does not belong rather than setting it to `undefined`:
  without `exactOptionalPropertyTypes`, `?: never` accepts `undefined`, so only
  absence holds in both modes.

## [3.5.0] - 2026-10-25

### Changed

- **Accepts `@mcp-abap-adt/interfaces-auth` `^4.0.0 || ^5.0.0 || ^6.0.0 || ^7.0.0 || ^8.0.0`.**
  8.0.0 adds the error kind `spnego` and the SPNego token source. What this
  package's exported types reach in `interfaces-auth` — `ICertificateMaterial`
  and `AUTH_TYPE_BASIC` / `AUTH_TYPE_JWT` — is declared identically in 8.0.0,
  and none reaches the error kinds, so the range widens in a minor (the rule of
  #123).

### Migrating to 3.5.0

Nothing to do.

## [3.4.0] - 2026-10-16

### Added

- **RFC through a message server and a logon group.** `ISapConfig` gains `mshost`, `msserv`,
  `sysid`, `group` and `saprouter` — the SAP NW RFC SDK's own connection parameter names, so a
  consumer passes them through unchanged. With `mshost` set, the RFC wire dials the message
  server (load-balanced logon by group) instead of one application server derived from `url`.
  All optional; nothing changes for a config that does not set them.

## [3.3.0] - 2026-10-07

### Changed

- **Accepts `@mcp-abap-adt/interfaces-auth` `^4.0.0 || ^5.0.0 || ^6.0.0 || ^7.0.0`.**
  7.0.0 adds the renewal and persistence strategies and removes
  `ITokenResult.refreshTokenDisposition`. What this package's exported types
  reach in `interfaces-auth` — `ICertificateMaterial` and `AUTH_TYPE_BASIC` /
  `AUTH_TYPE_JWT` — is declared identically in 7.0.0, and none reaches
  `ITokenResult`, the error kinds, `OPERATIONS` or `INTERACTIVE_OUTCOMES`, so
  the range widens in a minor (the rule of #123).

### Migrating to 3.3.0

Nothing to do.

## [3.2.0] - 2026-10-05

### Changed

- **Accepts `@mcp-abap-adt/interfaces-auth` `^4.0.0 || ^5.0.0 || ^6.0.0`.**
  6.0.0 adds two optional facts to the error contract (a major there, because
  its fact types are closed). What this package's exported types reach in
  `interfaces-auth` — `ICertificateMaterial` and `AUTH_TYPE_BASIC` /
  `AUTH_TYPE_JWT` — is declared identically in 6.0.0, so the range widens in a
  minor (the rule of #123). Nothing else changes.

### Migrating to 3.2.0

Nothing to do. Install `interfaces-auth` 6.x beside it when the rest of the
chain needs it; 4.x and 5.x keep working.

## [3.1.0] - 2026-10-05

### Changed

- **Accepts `@mcp-abap-adt/interfaces-auth` `^4.0.0 || ^5.0.0`** (it
  accepted `^4.0.0`). What this package's exported types reach in
  `interfaces-auth` — `ICertificateMaterial`, through
  `ICertificateMaterialLoader.load`, and `AUTH_TYPE_BASIC` / `AUTH_TYPE_JWT`,
  in the `AuthType` union — is unchanged in 5.0.0: their declarations are
  byte-identical in both, and this package's `dist` is byte-identical built
  against either. 5.0.0's breaking changes (the error contract, the removed
  code constants, the removed callback timeout) touch nothing declared here,
  so the range widens in a minor. `__typechecks__/certificateLoaderCompatibility.ts`
  holds it: the loaded material is assigned both ways to its 4.x shape and
  has the same field names, and the union is still `'jwt' | 'basic' | 'xsuaa'`
  — under either major.

### Migrating to 3.1.0

Nothing to do. Install `interfaces-auth` 5.x beside it when the rest of the
chain (`auth-providers` 6.0.0) needs it; 4.x keeps working.

## [3.0.0] - 2026-10-05

### Changed (breaking)

- **Requires `@mcp-abap-adt/interfaces-auth` ^4.0.0** (it accepted
  `^1.2.0 || ^2.0.0 || ^3.0.0`). This package's own declarations are
  byte-identical, but `ICertificateMaterialLoader.load` answers
  `interfaces-auth`'s `ICertificateMaterial`, whose optional fields 4.0.0
  declares `?: T | undefined`. Under `exactOptionalPropertyTypes`, code that
  keeps the loaded material in a shape of its own declaring `cert`, `key`,
  `pfx` or `passphrase` as `?: T` no longer compiles. Accepting 4.x within
  2.x would have handed that to a `^2` consumer on a fresh install, so the
  new range comes with a major: 2.x stays on `interfaces-auth` ≤ 3.
  `__typechecks__/certificateLoaderCompatibility.ts` holds the break (it
  fails against `interfaces-auth` 3.x).

### Migrating from 2.x

- Install `@mcp-abap-adt/interfaces-auth` ^4.0.0 beside this release.
- Without `exactOptionalPropertyTypes`, nothing else to do. With it, where
  `await loader.load(config)` is assigned to a type of your own, declare its
  optional fields `?: T | undefined` (or copy only the fields that are
  present). An `ICertificateMaterialLoader` you implement may now return a
  field set to `undefined`.
- Nothing else changed: same names, same shapes, same constants.

### Changed

- **Built under a stricter compiler and lint**: the repository's base
  `tsconfig` adds `noImplicitReturns`, `noFallthroughCasesInSwitch`,
  `noImplicitOverride`, `noUncheckedIndexedAccess` and
  `exactOptionalPropertyTypes`; lint fails on a warning.

## [2.0.1] - 2026-10-02

### Changed

- **Built from its own install.** The repository's packages are no longer npm
  workspaces (#116): this package builds and type-checks against its
  `@mcp-abap-adt/*` dependencies as published on the npm registry, never
  against a sibling's source, and carries its own `typescript` and
  `@types/node` as devDependencies. Its contract, its `dependencies` and the
  files it ships are unchanged — nothing to do for a consumer.

## [2.0.0] - 2026-10-01

### Removed

Moved, unchanged, to the new package `@mcp-abap-adt/interfaces-auth-broker`
1.0.0, and not re-exported (decision 34):

- `IConnectionConfig` → `@mcp-abap-adt/interfaces-auth-broker`
- `DestinationGrant` → `@mcp-abap-adt/interfaces-auth-broker`
- `IConfig` → `@mcp-abap-adt/interfaces-auth-broker`
- `ISessionStore` → `@mcp-abap-adt/interfaces-auth-broker`
- `IServiceKeyStore` → `@mcp-abap-adt/interfaces-auth-broker`
- `ITokenProviderResult` → `@mcp-abap-adt/interfaces-auth-broker`

This package held two subjects. What stays is the SAP system and its UAA
client — `ISapConfig`, `SapAuthType`, `SapConnectionType`, `IAuthorizationConfig`,
`ICertificateMaterialLoader`, `AUTH_TYPE_XSUAA` with `AuthType`/`AUTH_TYPES`,
and the validation results — which a token provider, the ABAP connection and
the ADT clients take. What left is the destination and its storage: the
broker's port, imported only by the stores, the broker and the servers that
build a broker. Decision 41.

`DestinationGrant` and the `grantType`, `expiresAt`, `oidc*` and `saml*` fields
of `IConnectionConfig` were prepared here as 1.2.0, which was never published;
they ship in `interfaces-auth-broker` 1.0.0, whose CHANGELOG describes them.

### Migration

Change the import path of the six names; nothing else changes — same names,
same shapes:

```ts
- import type { IConnectionConfig, ISessionStore } from '@mcp-abap-adt/interfaces-auth-sap';
+ import type { IConnectionConfig, ISessionStore } from '@mcp-abap-adt/interfaces-auth-broker';
```

A consumer that implements a store, or builds a broker, adds
`@mcp-abap-adt/interfaces-auth-broker@^1.0.0` and keeps
`interfaces-auth-sap@^2.0.0` for `IAuthorizationConfig` and `ISapConfig`. A
consumer that imports none of the six — a provider, a connection, a client —
only raises its range to `^2.0.0`.

### Changed

- The README states the `interfaces-auth` range the package accepts since
  1.1.0 (`^1.2.0 || ^2.0.0 || ^3.0.0`); it still named the 1.0.1 range.

## [1.1.0] - 2026-09-29

### Added

- **`'snc'`** in `SapAuthType` and in `IConnectionConfig.authType`. A consumer
  that switches exhaustively on either union gets a new case to handle.
- **`sncPartnerName`, `sncQop`, `sncLib`, `sncMyName`** (optional strings) on
  `ISapConfig` and `IConnectionConfig`. On `IConnectionConfig` because that is
  what the stores hand the broker: an SNC-only destination needs no
  authorization config, no username and no password. `sncQop` is one of `1`,
  `2`, `3`, `8`, `9`.

### Changed

- `@mcp-abap-adt/interfaces-auth` accepted as `^1.2.0 || ^2.0.0 || ^3.0.0`:
  this package uses `ICertificateMaterial` and the auth-type constants, which
  3.0.0 does not change.

## [1.0.1] - 2026-09-25

### Changed

- **`@mcp-abap-adt/interfaces-auth` accepted as `^1.2.0 || ^2.0.0`.** This
  package uses `AUTH_TYPE_BASIC`, `AUTH_TYPE_JWT` and `ICertificateMaterial`,
  none of which 2.0.0 changes (it made `AssertionContext.expectedInResponseTo`
  optional). With `^1.2.0` alone, a consumer on `interfaces-auth` 2.0.0 got a
  second, private copy of 1.x installed under this package. Nothing in this
  package's own declarations changes.

## [1.0.0] - 2026-09-23

### Added

- **The package — the SAP and BTP half of authentication**, 13 symbols from
  `@mcp-abap-adt/interfaces-adt` 8.0.0 and one new: `ISapConfig`,
  `SapAuthType`, `SapConnectionType`, `IConfig`, `IConnectionConfig`,
  `IAuthorizationConfig`, `ICertificateMaterialLoader`, `IServiceKeyStore`,
  `ISessionStore`, `ITokenProviderResult`, `IValidatedAuthConfig`,
  `AuthMethodPriority`, `IHeaderValidationResult`, and `AUTH_TYPE_XSUAA` with
  the `AuthType`/`AUTH_TYPES` union over all three authentication types.

  **Why a second authentication package rather than one.** Everything here left
  `interfaces-adt` because none of it is ADT — but half of what left is not SAP
  either. `AUTH_TYPE_JWT` is a bearer token and `AUTH_TYPE_BASIC` is a user with
  a password; a token provider, an OAuth grant and a credential mean the same
  thing off SAP entirely. Those are `@mcp-abap-adt/interfaces-auth` 1.2.0. What
  is here names something SAP or BTP owns: an `sap-client`, a service key, a
  destination, a UAA client, an RFC connection type, or **XSUAA — which is a BTP
  service, not a way of authenticating in general**, and therefore takes the
  union with it, because a set including it describes what a *BTP* connection
  accepts.

  The boundary was computed, not judged: the files naming XSUAA, UAA or
  `sap-client` in their **code** — a comment mentioning ABAP proves nothing —
  closed transitively over imports. That is why `ITokenProviderResult` is here
  and `ITokenProvider` is not: the result carries an `IConnectionConfig`.

- **`AUTH_TYPE_JWT` and `AUTH_TYPE_BASIC` are imported and deliberately not
  re-exported.** They are needed to build the union and a consumer takes them
  from the package that declares them. Forwarding is what decision 34 removed
  from this family; re-adding it one package down would be the same defect at a
  smaller scale.

### Dependencies

- **`@mcp-abap-adt/interfaces-auth` `^1.2.0`, and nothing else.**
  `interfaces-utils` was declared here at first and no file imports it: `auth`
  takes it for `ILogger`, which makes it that package's business and a
  transitive detail here. No cycle: `auth-sap` → `auth` → `utils`, checked by
  `tools/check-graph.js`, which now also rejects a dependency nothing imports.
