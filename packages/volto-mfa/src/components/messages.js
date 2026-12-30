import { defineMessages } from 'react-intl';

export default defineMessages({
  title: {
    id: 'Two-factor authentication',
    defaultMessage: 'Two-factor authentication',
  },
  code: { id: 'Code', defaultMessage: 'Code' },
  codeHelp: {
    id: 'Enter the code from your authenticator app, or one of your recovery codes.',
    defaultMessage:
      'Enter the code from your authenticator app, or one of your recovery codes.',
  },
  codeInvalid: {
    id: 'The code is not valid. Enter the current code.',
    defaultMessage: 'The code is not valid. Enter the current code.',
  },
  verify: { id: 'Verify', defaultMessage: 'Verify' },
  cancel: { id: 'Cancel', defaultMessage: 'Cancel' },
  remember: {
    id: 'Remember this device for 30 days',
    defaultMessage: 'Remember this device for 30 days',
  },
  scan: {
    id: 'Scan the QR code with an authenticator app on your phone.',
    defaultMessage: 'Scan the QR code with an authenticator app on your phone.',
  },
  enterCode: {
    id: 'Enter the code that the app shows, to confirm it works.',
    defaultMessage: 'Enter the code that the app shows, to confirm it works.',
  },
  cantScan: {
    id: "Can't scan the QR code?",
    defaultMessage: "Can't scan the QR code?",
  },
  enterKey: {
    id: 'Enter this key in your authenticator app:',
    defaultMessage: 'Enter this key in your authenticator app:',
  },
  qrCode: { id: 'QR code', defaultMessage: 'QR code' },
  recoveryCodes: {
    id: 'Your recovery codes',
    defaultMessage: 'Your recovery codes',
  },
  recoveryCodesHelp: {
    id: 'If you lose your phone, you can log in with one of these codes instead of a code from the app. Each code works once.',
    defaultMessage:
      'If you lose your phone, you can log in with one of these codes instead of a code from the app. Each code works once.',
  },
  recoveryCodesStore: {
    id: 'Store them somewhere safe, for example in a password manager. They are not shown again.',
    defaultMessage:
      'Store them somewhere safe, for example in a password manager. They are not shown again.',
  },
  download: { id: 'Download', defaultMessage: 'Download' },
  copy: { id: 'Copy', defaultMessage: 'Copy' },
  copied: { id: 'Copied', defaultMessage: 'Copied' },
  stored: {
    id: 'I have stored my recovery codes',
    defaultMessage: 'I have stored my recovery codes',
  },
  continue: { id: 'Continue', defaultMessage: 'Continue' },
  isOn: {
    id: 'Two-factor authentication is on.',
    defaultMessage: 'Two-factor authentication is on.',
  },
  isOnHelp: {
    id: 'When you log in, you enter a code from your authenticator app after your password.',
    defaultMessage:
      'When you log in, you enter a code from your authenticator app after your password.',
  },
  isOff: {
    id: 'Two-factor authentication is off.',
    defaultMessage: 'Two-factor authentication is off.',
  },
  isOffHelp: {
    id: "With two-factor authentication, you enter a code from an authenticator app on your phone after your password. Someone who knows your password can't log in without your phone.",
    defaultMessage:
      "With two-factor authentication, you enter a code from an authenticator app on your phone after your password. Someone who knows your password can't log in without your phone.",
  },
  required: {
    id: "Two-factor authentication is required on this site, so it can't be turned off.",
    defaultMessage:
      "Two-factor authentication is required on this site, so it can't be turned off.",
  },
  requiredSetUp: {
    id: 'Two-factor authentication is required on this site. Set it up now, or you will be asked to the next time you log in.',
    defaultMessage:
      'Two-factor authentication is required on this site. Set it up now, or you will be asked to the next time you log in.',
  },
  setUp: { id: 'Set up 2FA', defaultMessage: 'Set up 2FA' },
  recoveryCodesTitle: {
    id: 'Recovery codes',
    defaultMessage: 'Recovery codes',
  },
  recoveryCodesLeft: {
    id: 'You have {count} recovery codes left. Making new codes replaces the old ones.',
    defaultMessage:
      'You have {count} recovery codes left. Making new codes replaces the old ones.',
  },
  newRecoveryCodes: {
    id: 'Make new recovery codes',
    defaultMessage: 'Make new recovery codes',
  },
  turnOffTitle: { id: 'Turn off', defaultMessage: 'Turn off' },
  turnOffHelp: {
    id: 'To turn off two-factor authentication, enter the code from your authenticator app',
    defaultMessage:
      'To turn off two-factor authentication, enter the code from your authenticator app',
  },
  turnOff: { id: 'Turn off 2FA', defaultMessage: 'Turn off 2FA' },
  turnedOff: {
    id: 'Two-factor authentication is off.',
    defaultMessage: 'Two-factor authentication is off.',
  },
  stillOn: {
    id: 'The code is not valid. Two-factor authentication is still on.',
    defaultMessage:
      'The code is not valid. Two-factor authentication is still on.',
  },
  back: { id: 'Back', defaultMessage: 'Back' },
  failed: {
    id: 'Something went wrong. Try again.',
    defaultMessage: 'Something went wrong. Try again.',
  },
  resetTitle: { id: 'Reset', defaultMessage: 'Reset' },
  resetIntro: {
    id: 'For a new phone or authenticator app, set up two-factor authentication again with a new key. Your current app keeps working until you enter a valid code from the new one.',
    defaultMessage:
      'For a new phone or authenticator app, set up two-factor authentication again with a new key. Your current app keeps working until you enter a valid code from the new one.',
  },
  resetHelp: {
    id: 'To reset two-factor authentication, enter the code from your authenticator app, or a recovery code if you lost your phone',
    defaultMessage:
      'To reset two-factor authentication, enter the code from your authenticator app, or a recovery code if you lost your phone',
  },
  reset: { id: 'Reset 2FA', defaultMessage: 'Reset 2FA' },
  resetPending: {
    id: 'Your current authenticator app keeps working until you enter a valid code from the new one.',
    defaultMessage:
      'Your current authenticator app keeps working until you enter a valid code from the new one.',
  },
  loginCode: {
    id: 'Enter the code from your authenticator app to log in.',
    defaultMessage: 'Enter the code from your authenticator app to log in.',
  },
  loginSetUp: {
    id: 'Set up two-factor authentication to log in.',
    defaultMessage: 'Set up two-factor authentication to log in.',
  },
});
