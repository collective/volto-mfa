---
myst:
  html_meta:
    "description": "Terms used in the Volto MFA documentation."
    "property=og:description": "Terms used in the Volto MFA documentation."
    "property=og:title": "Glossary"
    "keywords": "Volto MFA, glossary, two-factor authentication, TOTP, passkey, recovery code, PAS"
---

(glossary-label)=

# Glossary

```{glossary}
:sorted: true

Plone
    [Plone](https://plone.org/) is an open-source content management system that is used to create, edit, and manage digital content, like websites, intranets and custom solutions.

Volto
    [Volto](https://github.com/plone/volto) is the React-based frontend of Plone.
    It talks to the backend through the {term}`REST API`.

add-on
    An add-on in Plone extends its functionality.
    It is code that is released as a package to make it easier to install.

    In Volto, an add-on is a JavaScript package, such as Volto MFA.

    In Plone core, an add-on is a Python package, such as pas.plugins.tfa.

REST API
    [plone.restapi](https://6.docs.plone.org/plone.restapi/docs/source/index.html) gives access to a Plone site in JSON.
    Volto uses it for everything, including the login.

PAS
Pluggable Authentication Service
    The part of Plone that checks who a user is.
    Plugins add ways to log in or extra checks, such as pas.plugins.tfa for the second factor.

two-factor authentication
2FA
    A login that needs two different kinds of proof: something the user knows, such as a password, and something the user has, such as a phone.

authenticator app
    An app on a phone or computer that shows a new {term}`TOTP` code every 30 seconds, such as Google Authenticator, Microsoft Authenticator, Aegis, 1Password or Bitwarden.

TOTP
    Time-based one-time password, an open standard (RFC 6238).
    The site and the {term}`authenticator app` share a secret key, and both compute a 6-digit code from that key and the current time.

recovery code
    A code for a user who has lost the phone, used instead of a code from the {term}`authenticator app`.
    Each one works once.

passkey
    A key pair that a device makes for one site, used to log in with a fingerprint, face or device PIN instead of password and code.
    The site stores only the public key.
    Passkeys are based on the WebAuthn standard.
```
