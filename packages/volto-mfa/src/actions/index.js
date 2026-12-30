/**
 * Requests to the REST API of pas.plugins.tfa.
 *
 * The components use the promise that `dispatch` returns, so these actions
 * need no reducers: the results are shown once and not kept in the store.
 */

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
