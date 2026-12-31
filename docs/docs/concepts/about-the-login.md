---
myst:
  html_meta:
    "description": "What happens between the password and the token when a user with 2FA logs in to Volto"
    "property=og:description": "What happens between the password and the token when a user with 2FA logs in to Volto"
    "property=og:title": "About the login with a code step"
    "keywords": "Volto MFA, login, code step, TOTP, @login, signature, rate limit"
---

# About the login with a code step

A user without 2FA logs in to Volto in one step: login name and password, then they are in.
A user with 2FA takes two steps.
This page follows those two steps, and explains the choices behind them.

## The password step

The login form of Volto MFA looks like Volto's own form.

```{image} /_static/images/login-form.png
:alt: The login form with Login Name and Password, a "Forgot your password?" link, a "Log in with a passkey" link and a "Log in" button.
:width: 408px
```

The only addition is {guilabel}`Log in with a passkey`.
The add-on shows that link only in browsers that support passkeys.
A passkey replaces both steps, so it has its own page: {doc}`about-passkeys`.

The form sends the login name and password to the `@login` endpoint of the REST API, like Volto does.
What comes back depends on the user:

- **No 2FA, and 2FA is optional**: a token. The user is logged in, as with plain Volto.
- **2FA is on**: no token yet, but a _challenge_. The form moves on to the code step.
- **2FA is on, on a remembered device**: a token, as without 2FA. See {doc}`about-remembering-a-device`.
- **2FA is required, but the user has not set it up**: also a challenge, with a QR code. The form shows the setup instead of the code step. See {doc}`about-optional-and-required`.

```{mermaid}
sequenceDiagram
    actor User
    participant Volto as Volto MFA
    participant API as @login (pas.plugins.tfa)
    User->>Volto: login name + password
    Volto->>API: login, password
    API-->>Volto: challenge: login, signature
    Volto->>User: code step
    User->>Volto: code from the app
    Volto->>API: login, code, signature
    API-->>Volto: token
    Volto->>User: logged in
```

## The code step

```{image} /_static/images/code-step.png
:alt: The code step titled "Two-factor authentication": "Enter the code from your authenticator app to log in", a Code field, the option "Remember this device for 30 days" and a "Verify" button.
:width: 408px
```

The user opens the authenticator app and types the code it shows.
The same field also takes a recovery code, for a user who has lost the phone.
One field for both keeps the step simple: users don't have to find a "use a recovery code instead" link while they are already worried about a lost phone.
The backend first checks the code against the app's key, then against the recovery codes.

{guilabel}`Remember this device for 30 days` is only there when the site allows it.
{doc}`about-remembering-a-device` explains that choice.

### Why the password is not asked again

The code step doesn't send the password a second time.
The browser would have to keep the password in memory between the steps, and send it over the network twice.
Instead, the challenge from the password step contains a _signature_: proof, made by the server, that this user entered the right password a moment ago.
The code step sends the login name, the code and that signature.

The signature is valid for 10 minutes, and only for that user.
So a code alone logs nobody in, even a correct one.
An attacker needs both the password and the phone at the same time, which is the point of two factors.

### Why a code works only once

The code from the app changes every 30 seconds, and the backend accepts each code only once.
That matters when someone sees the code over the user's shoulder, or catches it in transit.
By the time they type it, it has already been used.

The price is small: a user who logs in twice within 30 seconds waits for the next code.

### Why wrong codes are counted

A code has 6 digits, so there are a million possible codes.
Without a limit, a script could try them all.
After 5 wrong codes in a row, the backend refuses all codes of that user for 15 minutes, correct ones too.
The limit counts per user, not per browser, so it also holds when the attempts come from many computers.

```{image} /_static/images/code-step-invalid.png
:alt: The code step with the message "The code is not valid. Enter the current code." above the Code field.
:width: 408px
```

A wrong code shows "The code is not valid. Enter the current code."
After the fifth, the message says to try again in 15 minutes.
The limit applies everywhere codes are entered: the login, and the forms on the Two-factor authentication page.

## After the code

When the code is right, `@login` sends the token, and Volto MFA hands it to Volto.
Volto stores it as after any login and sends the user back to the page they came from.

There is one exception.
If the code step finished a setup, during a login with 2FA required, the answer also has the new recovery codes.
Volto MFA shows them first, and logs the user in after {guilabel}`Continue`.
The {doc}`about-recovery-codes` page explains why they are shown at that moment and never again.
