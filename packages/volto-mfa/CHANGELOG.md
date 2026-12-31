# Changelog

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://6.docs.plone.org/contributing/index.html#contributing-change-log-label
-->

<!-- towncrier release notes start -->

## 1.0.0-alpha.0 (unreleased)

### Feature

- Two-factor authentication for Volto, with pas.plugins.tfa: the code step after the password at login, the QR code when 2FA is required and not set up yet, recovery codes, "Remember this device for 30 days", "Log in with a passkey" on the login form, and a "Two-factor authentication" page to set up, reset or turn off 2FA, to make new recovery codes (after a code) and to add or remove passkeys. After 5 wrong codes, a message says to try again in 15 minutes. [#1](https://github.com/collective/volto-mfa/issues/1)
- Translations in Dutch, French, German, Italian, Portuguese, Brazilian Portuguese and Spanish.

### Internal

- The login form is split into steps: a reducer, `PasswordStep`, `CodeStep` and `SetupStep` with controlled inputs, `loginSucceeded(token)` as the only link to Volto's login reducer, and `helpers/contract.js` with the keys of the `@login` challenge reply. [#3](https://github.com/collective/volto-mfa/issues/3)
- The two-factor authentication page derives one view (`codes`, `setup`, `on`, `off`) and renders `TwoFactorOn` or `TwoFactorOff`; each code form has its own input. [#4](https://github.com/collective/volto-mfa/issues/4)

### Documentation

- Concepts pages that explain the add-on, with screenshots: two-factor authentication in Volto, the login with a code step, recovery codes, remembering a device, optional and required 2FA, and passkeys. A glossary with the terms they use, and the shield logo instead of the scaffold's.
- How-to guide: install two-factor authentication in Plone with Volto, with pas.plugins.tfa in the backend and the REST API on the frontend's host name for passkeys.
- The docs build pins linkify-it-py below 3: version 3.0.0 doesn't work with markdown-it-py 4.4.
