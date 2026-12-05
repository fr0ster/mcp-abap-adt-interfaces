# @mcp-abap-adt/interfaces-auth-sap
[![Stand With Ukraine](https://raw.githubusercontent.com/vshymanskyy/StandWithUkraine/main/badges/StandWithUkraine.svg)](https://stand-with-ukraine.pp.ua)

The SAP and BTP half of authentication: SAP system configuration, the UAA client, XSUAA and certificate loading. Everything authentication means anywhere else is [`interfaces-auth`](../interfaces-auth); the destination and the stores that hold it are [`interfaces-auth-broker`](../interfaces-auth-broker).

## TL;DR

- **The SAP system** — `ISapConfig`, a union by connection type since 4.0.0: `ISapHttpConfig` (a `url`, an optional `language` sent as `sap-language` on every request, no other RFC key) or `ISapRfcConfig` (`connectionType: 'rfc'`, `client`, a required `language`, no `url`, and one address: `ISapRfcApplicationServer` with `ashost` + `sysnr`, or `ISapRfcMessageServer` with `mshost` + `group` and `msserv`, `sysid` or both). Beside them `ISapConfigBase` (the authentication fields both shapes share), `ISapRfcLogon` (what every RFC shape states besides its address), `SapAuthType`, `SapConnectionType`. See [Migrating to 4.0.0](#migrating-to-400).
- **The UAA client** — `IAuthorizationConfig`: the URL, client ID and secret a token is obtained and refreshed with.
- **BTP** — `AUTH_TYPE_XSUAA` and the `AuthType`/`AUTH_TYPES` union over all three: XSUAA is a BTP service, so a set that includes it describes what a *BTP* connection accepts.
- **Client certificates** — `ICertificateMaterialLoader`.
- **What a validator answers** — `IValidatedAuthConfig`, `AuthMethodPriority`, `IHeaderValidationResult`.
- **Not here since 2.0.0: the destination and its storage** — `IConnectionConfig`, `DestinationGrant`, `IConfig`, `ISessionStore`, `IServiceKeyStore`, `ITokenProviderResult` are [`interfaces-auth-broker`](../interfaces-auth-broker), and are not re-exported. Change the import path; nothing else changes (see [Migrating to 2.0.0](#migrating-to-200)).
- **`AUTH_TYPE_JWT` and `AUTH_TYPE_BASIC` are not here**, and are deliberately not re-exported: a bearer token and a user with a password mean the same thing off SAP, so they are in `interfaces-auth`, and forwarding is the duplication this family removed (decision 34).
- Depends on `@mcp-abap-adt/interfaces-auth` and on nothing else: `^4.0.0 || ^5.0.0 || ^6.0.0 || ^7.0.0 || ^8.0.0` since 3.5.0 (`^4.0.0 || ^5.0.0 || ^6.0.0 || ^7.0.0` in 3.3.0 and 3.4.0; `^4.0.0 || ^5.0.0 || ^6.0.0` in 3.2.0) (`^4.0.0 || ^5.0.0` in 3.1.0; 5.0.0's error contract reaches nothing declared here; see [Migrating to 3.1.0](#migrating-to-310)); `^4.0.0` in 3.0.0, a major, because `ICertificateMaterialLoader.load` answers `ICertificateMaterial`, whose optional fields 4.0.0 lets hold `undefined` (see the CHANGELOG's migration note); `^1.2.0 || ^2.0.0 || ^3.0.0` in 2.x. `interfaces-utils` reaches it through that package, for `ILogger`. `interfaces-auth-broker` depends on this package, for `IAuthorizationConfig`. Types and constants; no implementation.

## Install

```bash
npm install @mcp-abap-adt/interfaces-auth-sap
```

## Use

```typescript
import type { IAuthorizationConfig, ISapConfig } from '@mcp-abap-adt/interfaces-auth-sap';
import { AUTH_TYPE_XSUAA } from '@mcp-abap-adt/interfaces-auth-sap';
import { AUTH_TYPE_BASIC } from '@mcp-abap-adt/interfaces-auth';
```

Two packages in one file is the point: the union's SAP member and its generic members are declared where each is true.

A configuration is built as the shape of its wire; `connectionType` narrows the union:

```typescript
import type { ISapConfig, ISapRfcConfig } from '@mcp-abap-adt/interfaces-auth-sap';

const http: ISapConfig = { url: 'https://sap.example.com', authType: 'basic', client: '100' };

const rfc: ISapRfcConfig = {
  connectionType: 'rfc',
  authType: 'snc',
  client: '100',
  language: 'EN',
  ashost: 'sap.example.com',
  sysnr: '00',
};

function origin(config: ISapConfig): string | undefined {
  return config.connectionType === 'rfc' ? undefined : config.url;
}
```

## Migrating to 4.0.0

`ISapConfig` is a union by connection type (see the CHANGELOG for the whole entry).

- **Narrow on `connectionType` before using `url` as a string**: on the unnarrowed `ISapConfig`, `config.url` compiles but reads `string | undefined` (RFC declares it `url?: never`); only on `ISapHttpConfig` is it a definite `string`. `connectionType` `'http'` or absent is HTTP, so an HTTP literal compiles unchanged unless it states an RFC key.
- **`ISapConfig` is a union type alias, not an interface**: `interface X extends ISapConfig {}` no longer compiles. Extend the branch you mean (`ISapHttpConfig`, `ISapRfcApplicationServer`), or intersect in a type alias: `type X = ISapConfig & { … }`, which is also the way for `ISapRfcMessageServer`.
- **An RFC config states `client`, `language` and exactly one address**, and no `url`: `ashost` + `sysnr`, or `mshost` + `group` with `msserv`, `sysid` or both. One that gave its host and system number through `url` (`http://host:80NN`) states `ashost: 'host'`, `sysnr: 'NN'`. Nothing is defaulted: no client `000`, no language `EN`, no group `PUBLIC`.
- **`saprouter` is RFC only**; an HTTP config removes it. **`language` is optional on HTTP since 4.1.0** (sent as `sap-language` on every request; the two-letter ISO code, passed as it is — a one-letter key does not switch the language; absent, SAP answers in the user's own language) and required on RFC.
- **`ashost`, `sysnr` and `language` are new.**
- **Build each config inside the branch that knows its wire, and omit a key that does not belong** instead of setting it to `undefined`: without `exactOptionalPropertyTypes`, `?: never` accepts `undefined`.

## Migrating to 3.3.0

Nothing to do. 3.3.0 accepts `@mcp-abap-adt/interfaces-auth` 7.x beside 4.x to 6.x; what this package takes from it is declared identically in all of them.

## Migrating to 3.2.0

Nothing to do. 3.2.0 accepts `@mcp-abap-adt/interfaces-auth` 6.x beside 4.x and 5.x; what this package takes from it (`ICertificateMaterial`, `AUTH_TYPE_BASIC` / `AUTH_TYPE_JWT`) is declared identically in all three.

## Migrating to 3.1.0

Nothing to do. 3.1.0 accepts `@mcp-abap-adt/interfaces-auth` 5.x beside 4.x. What this package's types take from it — `ICertificateMaterial` through `ICertificateMaterialLoader.load`, and `AUTH_TYPE_BASIC` / `AUTH_TYPE_JWT` in the `AuthType` union — is declared identically in both, so a consumer moving to `interfaces-auth` 5.0.0 (the error contract) keeps this package as it is, and one staying on 4.x is unaffected. `__typechecks__/certificateLoaderCompatibility.ts` holds that under either major.

## Migrating to 2.0.0

Six names moved, unchanged, to `@mcp-abap-adt/interfaces-auth-broker` 1.0.0: `IConnectionConfig`, `DestinationGrant`, `IConfig`, `ISessionStore`, `IServiceKeyStore`, `ITokenProviderResult`. Change the import path; nothing else changes.

```ts
- import type { IConnectionConfig, ISessionStore } from '@mcp-abap-adt/interfaces-auth-sap';
+ import type { IConnectionConfig, ISessionStore } from '@mcp-abap-adt/interfaces-auth-broker';
```

A store, the broker, or a server that builds one adds `interfaces-auth-broker@^1.0.0` and keeps this package at `^2.0.0` for `IAuthorizationConfig` and `ISapConfig`. A provider, a connection or a client that imports none of the six only raises its range. Why the split: decision 41 in `docs/architecture/DECISIONS.md`.

## What belongs here

**A contract whose own fields or values name something SAP or BTP owns** — an SAP system, a UAA client, XSUAA, an RFC connection — and not the destination or its storage, whose fields name the broker's port and which is [`interfaces-auth-broker`](../interfaces-auth-broker). That is decision 35 in `docs/architecture/DECISIONS.md`, and it is the whole rule — decision 41 is it applied to the two subjects 1.x held; the first accepting package does not decide it, because `auth-providers` accepts both halves.

The split was computed rather than judged: every file naming XSUAA, UAA or `sap-client` in its **code** — a comment mentioning ABAP proves nothing — closed transitively over its imports, so a file taking one of those types came with it. That is how `ITokenProviderResult` came here in 1.0.0: it is the result of authenticating an `IConnectionConfig`, and it left with it in 2.0.0.

Implementations are elsewhere — `@mcp-abap-adt/connection`, `mcp-abap-adt-auth-broker`, `-auth-stores`, `-auth-providers`.

## Where these contracts were

`@mcp-abap-adt/interfaces-adt`, until its 9.0.0. Three repositories imported 10, 7 and 17 names from that package and not one was an ADT contract, so they tracked the ADT contract's release rate to describe authentication. `@mcp-abap-adt/interfaces` re-exported them until 51.0.0, deprecated; that facade is deleted (decision 34).

## Licence

`LGPL-3.0-only`.
