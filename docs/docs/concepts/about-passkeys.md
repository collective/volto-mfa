---
myst:
  html_meta:
    "description": "What a passkey is, why it replaces both password and code, and what it means for a Volto site"
    "property=og:description": "What a passkey is, why it replaces both password and code, and what it means for a Volto site"
    "property=og:title": "About passkeys"
    "keywords": "Volto MFA, passkeys, WebAuthn, Touch ID, Windows Hello, phishing, two-factor authentication"
---

# About passkeys

## What a code can't stop

A code from an authenticator app stops an attacker who only has the password.
It doesn't stop a good phishing page.
The page asks for the password, then for the code, and passes both to the real site within the 30 seconds that the code is valid.
The user typed everything into the wrong site, and nothing in the code could tell them.

A passkey closes that gap.
It is a key pair made by the user's device for one site.
The private key stays on the device, or in the user's password manager, and the site only gets the public key.
At login, the browser asks the device to sign a challenge from the site, and the browser itself checks which site is asking.
On a phishing domain, the browser doesn't offer the passkey at all.
There is nothing to type, so there is nothing to pass on.

## Why a passkey replaces both password and code

Before it signs, the device checks the user: a fingerprint, a face, or the PIN of the device.
So a login with a passkey proves two things: the user has the device, and the user is who unlocked it.
Those are two factors, and each is stronger than a password.

That is why pas.plugins.tfa treats a passkey login as a complete login with 2FA, also on sites where 2FA is required.
Asking for a code after a passkey would add work without adding protection.

```{image} /_static/images/login-form.png
:alt: The login form with "Log in with a passkey" in the bottom left corner, next to the "Log in" button.
:width: 408px
```

{guilabel}`Log in with a passkey` doesn't need a login name.
The passkeys are made as _discoverable_ credentials, so the browser knows which accounts it has for the site and offers them.
On a Mac this goes straight to Touch ID, and on Windows to Windows Hello.
The site asks the browser to prefer a passkey on the device itself, so the browser doesn't first ask for a security key.

When a browser doesn't support passkeys, the link is not shown, and users log in with password and code as before.
When the user cancels the browser's prompt, nothing happens, and the password form is still there.

## Adding a passkey needs the password

```{image} /_static/images/passkeys.png
:alt: The Passkeys section of the Two-factor authentication page: a message that the passkey is added, a table with the passkey "MacBook", added December 31, 2026, last used Never, with a Remove button, and below it the Name and password fields with the "Add a passkey" button.
```

Users add passkeys at the bottom of the Two-factor authentication page.
They give each one a name, such as `MacBook` or `Phone`, so they can recognise it later in the list.
The list also shows when each passkey was last used, which helps to spot one that is no longer needed.

Adding a passkey asks for the password, even though the user is already logged in.
A passkey is a way in that lasts.
Someone who gets hold of a logged-in browser, for a few minutes, could otherwise add a passkey of their own and keep access long after the session has ended.
The password makes sure that the person adding the passkey is the account owner.

Removing a passkey on this page removes the public key from the site, so that passkey no longer logs in.
The private key is still on the device or in the password manager, which is why the page reminds the user to remove it there too.

## Passkeys and 2FA are separate

Passkeys don't depend on the authenticator app.
A user can add a passkey with 2FA off, and turning 2FA off keeps the passkeys.
A user with both can choose at each login: the passkey when it is at hand, password and code when it isn't, for example on a borrowed computer.

When an administrator turns off 2FA for a user, the passkeys are removed too.
That is usually because a device was lost or stolen, and a passkey on that device should not keep working.

## Passkeys belong to a domain

A passkey works on the domain it was made for, and on no other.
That is what protects it against phishing, and it has consequences for the people who run the site:

- **The site's address matters.** With Volto, the REST API must be reached through `++api++` on the host name of the frontend, so that the backend sees the same domain as the browser. With the API on a separate domain, the domain of the passkey and the domain in the browser would not match, and passkeys would not work.
- **A new domain means new passkeys.** When a site moves to another domain, the passkeys made for the old one stop working. Users log in with password and code, and add new passkeys.
- **Test and production are different sites.** A passkey made on a test server doesn't work in production, and the other way round.

The challenge that the site asks the device to sign works once, for 5 minutes, so a recorded login can't be replayed later.
