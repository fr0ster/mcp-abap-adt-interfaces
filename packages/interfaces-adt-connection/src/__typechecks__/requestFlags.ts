// Compile-only assertions for the request flags. If these stop compiling, the types regressed.

import type { IAbapRequestOptions } from '../IAbapRequestOptions';

const base = { url: '/x', method: 'POST', timeout: 1000 } as const;

export const _noLogTrue: IAbapRequestOptions = { ...base, noLog: true };
export const _noResendTrue: IAbapRequestOptions = { ...base, noResend: true };
export const _statelessTrue: IAbapRequestOptions = {
  ...base,
  stateless: true,
};
export const _rawTextTrue: IAbapRequestOptions = { ...base, rawText: true };
export const _allFlagsAbsent: IAbapRequestOptions = { ...base };
export const _allFlagsUndefined: IAbapRequestOptions = {
  ...base,
  noLog: undefined,
  noResend: undefined,
  stateless: undefined,
  rawText: undefined,
};

// @ts-expect-error a flag is `true` or absent, never `false`
export const _noLogFalse: IAbapRequestOptions = { ...base, noLog: false };
// @ts-expect-error a flag is `true` or absent, never `false`
export const _noResendFalse: IAbapRequestOptions = { ...base, noResend: false };
export const _statelessFalse: IAbapRequestOptions = {
  ...base,
  // @ts-expect-error a flag is `true` or absent, never `false`
  stateless: false,
};

// @ts-expect-error a flag is `true`, not a string
export const _noLogYes: IAbapRequestOptions = { ...base, noLog: 'yes' };
// @ts-expect-error a flag is `true`, not a string
export const _noResendYes: IAbapRequestOptions = { ...base, noResend: 'yes' };
// @ts-expect-error a flag is `true`, not a string
export const _statelessYes: IAbapRequestOptions = { ...base, stateless: 'yes' };

// @ts-expect-error a flag is `true` or absent, never `false`
export const _rawTextFalse: IAbapRequestOptions = { ...base, rawText: false };
// @ts-expect-error a flag is `true`, not a string
export const _rawTextYes: IAbapRequestOptions = { ...base, rawText: 'yes' };

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
const assertTrue = <_T extends true>(): void => undefined;

// admitNotModified is exactly `true | undefined`: not `boolean`, not required.
assertTrue<Equal<IAbapRequestOptions['admitNotModified'], true | undefined>>();
export const _admitNotModifiedTrue: IAbapRequestOptions = {
  ...base,
  admitNotModified: true,
};
export const _admitNotModifiedUndefined: IAbapRequestOptions = {
  ...base,
  admitNotModified: undefined,
};
export const _admitNotModifiedFalse: IAbapRequestOptions = {
  ...base,
  // @ts-expect-error a flag is `true` or absent, never `false`
  admitNotModified: false,
};
