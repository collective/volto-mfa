/**
 * The steps of the login form: `password`, then `code` (2FA is set up) or
 * `setup` (the QR code), and after a setup `codes` (the recovery codes).
 */
import { ACTION_SETUP } from '../../helpers/contract';

export const initialState = {
  step: 'password',
  // The reply of the password step (see helpers/contract.js).
  challenge: null,
  // The reply of the code step after a setup: a token and recovery codes.
  recovery: null,
  // The message for a refused code, or null.
  error: null,
  // The request on its way: 'password', 'passkey', 'code' or null.
  pending: null,
};

export function loginReducer(state, action) {
  switch (action.type) {
    case 'request':
      return { ...state, pending: action.pending, error: null };
    case 'challenge':
      return {
        ...state,
        pending: null,
        challenge: action.challenge,
        step: action.challenge.action === ACTION_SETUP ? 'setup' : 'code',
      };
    case 'recovery':
      return {
        ...state,
        pending: null,
        recovery: action.result,
        step: 'codes',
      };
    case 'done':
      return { ...state, pending: null };
    case 'failed':
      return { ...state, pending: null, error: action.error ?? null };
    default:
      return state;
  }
}
