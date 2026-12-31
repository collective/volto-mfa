/**
 * Requests to the REST API of pas.plugins.tfa.
 *
 * The components use the promise that `dispatch` returns, so these actions
 * need no reducers: the results are shown once and not kept in the store.
 */
import { LOGIN } from '@plone/volto/constants/ActionTypes';

export const MFA_LOGIN = 'MFA_LOGIN';
export const MFA_STATUS = 'MFA_STATUS';
export const MFA_ACTION = 'MFA_ACTION';

/** Password step of `@login`: a token, or the code step to take next. */
export function loginWithPassword(login, password) {
  return {
    type: MFA_LOGIN,
    request: { op: 'post', path: '@login', data: { login, password } },
  };
}

/** Code step of `@login`: a token, and the recovery codes after a setup. */
export function loginWithCode(login, otp, { remember, signature } = {}) {
  const data = { login, otp };
  if (remember) data.remember = true;
  if (signature) data.signature = signature;
  return {
    type: MFA_LOGIN,
    request: { op: 'post', path: '@login', data },
  };
}

/** The logged-in user's 2FA: `GET @tfa`. */
export function getTwoFactorStatus() {
  return {
    type: MFA_STATUS,
    request: { op: 'get', path: '@tfa' },
  };
}

/** `POST @tfa/setup`, `@tfa/verify`, `@tfa/disable` or `@tfa/recovery-codes`. */
export function twoFactorAction(action, code) {
  return {
    type: MFA_ACTION,
    request: {
      op: 'post',
      path: `@tfa/${action}`,
      data: code === undefined ? {} : { code },
    },
  };
}

export const MFA_PASSKEYS = 'MFA_PASSKEYS';

/** The logged-in user's passkeys: `GET @passkeys`. */
export function getPasskeys() {
  return {
    type: MFA_PASSKEYS,
    request: { op: 'get', path: '@passkeys' },
  };
}

/** Options to make a passkey, after the password: `POST @passkeys/options`. */
export function passkeyOptions(password) {
  return {
    type: MFA_ACTION,
    request: { op: 'post', path: '@passkeys/options', data: { password } },
  };
}

/** Store the new passkey: `POST @passkeys`. */
export function addPasskey(credential, challenge, name) {
  return {
    type: MFA_ACTION,
    request: {
      op: 'post',
      path: '@passkeys',
      data: { credential, challenge, name },
    },
  };
}

/** `DELETE @passkeys/<id>` */
export function removePasskey(id) {
  return {
    type: MFA_ACTION,
    request: { op: 'del', path: `@passkeys/${id}` },
  };
}

/** Options to log in with a passkey: `POST @passkey-login/options`. */
export function passkeyLoginOptions() {
  return {
    type: MFA_LOGIN,
    request: { op: 'post', path: '@passkey-login/options' },
  };
}

/** Log in with a passkey: `POST @passkey-login`, a token as from `@login`. */
export function loginWithPasskey(credential, challenge) {
  return {
    type: MFA_LOGIN,
    request: {
      op: 'post',
      path: '@passkey-login',
      data: { credential, challenge },
    },
  };
}

/**
 * Log in to Volto with a token from `@login` or `@passkey-login`: the
 * success action of Volto's own login, which its userSession reducer
 * stores. The only place that depends on Volto's login reducer.
 */
export function loginSucceeded(token) {
  return { type: `${LOGIN}_SUCCESS`, result: { token } };
}
