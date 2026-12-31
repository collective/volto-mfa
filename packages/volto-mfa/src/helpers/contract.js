/**
 * The reply of pas.plugins.tfa's `@login` after the password step of a user
 * with 2FA, or when 2FA is required: the code step comes next. The backend
 * builds it in `plugins.challenge_reply` and fixes its keys in
 * `test_service_login.test_challenge_keys`; keep both lists the same.
 */

/** The keys of the reply. */
export const CHALLENGE_KEYS = [
  // "totp"
  'type',
  // ACTION_CODE or ACTION_SETUP
  'action',
  // The user id, for the code step.
  'login',
  // For a setup: the otpauth:// URI of the new key; else null.
  'qr_code',
  // The signature of the password step, for the code step.
  'signature',
  // Whether "Remember this device" may be offered.
  'remember_device',
];

/** The user has 2FA: enter a code. */
export const ACTION_CODE = 'challenge';
/** 2FA is required but not set up yet: scan the QR code, then enter a code. */
export const ACTION_SETUP = 'add';

/** Whether a reply of `@login` is a challenge instead of a token. */
export const isChallenge = (reply) =>
  reply?.action === ACTION_CODE || reply?.action === ACTION_SETUP;
