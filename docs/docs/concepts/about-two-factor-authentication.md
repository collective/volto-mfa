---
myst:
  html_meta:
    "description": "Why a second factor, and how Volto MFA and pas.plugins.tfa share the work"
    "property=og:description": "Why a second factor, and how Volto MFA and pas.plugins.tfa share the work"
    "property=og:title": "About two-factor authentication in Volto"
    "keywords": "Volto MFA, two-factor authentication, 2FA, pas.plugins.tfa, PAS, Volto"
---

# About two-factor authentication in Volto

## Why a password is not enough

A password is something you know, and anything you know can be learned by someone else.
Passwords leak from other sites where people used the same one.
A phishing mail asks for them on a page that looks like your site.
Malware reads them as they are typed.
In each case the attacker logs in as the user, and the site can't see the difference.

Two-factor authentication (2FA) adds _something you have_: a phone with an authenticator app.
The app shows a new 6-digit code every 30 seconds.
The site asks for that code after the password.
An attacker who has the password still needs the phone.

```{image} /_static/images/tfa-off.png
:alt: The Two-factor authentication page with 2FA off. It says that someone who knows your password can't log in without your phone, and has a "Set up 2FA" button.
```

The codes follow an open standard, time-based one-time passwords ({term}`TOTP`).
The site and the app share a secret key, and both compute the code from that key and the current time.
So the app works without a network connection, and any TOTP app works: Google Authenticator, Microsoft Authenticator, Aegis, 1Password, Bitwarden and many more.
Volto MFA does not need its own app, and users who already have one can use it.

## Two packages, one login

Volto MFA is the frontend half of the work.
The backend half is [pas.plugins.tfa](https://github.com/collective/pas.plugins.tfa), a Plone add-on.
Volto MFA does nothing on its own: it needs pas.plugins.tfa on the backend.

```{mermaid}
flowchart TB
    user([User])
    subgraph frontend [Volto]
        mfa[Volto MFA<br/>login form, code step,<br/>2FA page]
    end
    subgraph backend [Plone]
        api[REST API<br/>@login, @tfa, @passkeys]
        pas[pas.plugins.tfa<br/>in PAS]
        data[(keys, recovery codes,<br/>passkeys)]
    end
    user --> mfa
    mfa -- JSON --> api
    api --> pas
    pas --> data
```

The split is deliberate.
Plone checks logins in {term}`PAS`, its pluggable authentication service.
pas.plugins.tfa is a PAS plugin, so the second factor is part of the login itself, wherever that login comes from.
The same check runs for the Classic UI login form, for Volto, and for any client of the REST API.
If the check lived in the frontend, a script could skip the frontend and call the REST API with only a password.

That leaves the frontend with the parts people see and touch:

- the login form, with the code step after the password,
- the Two-factor authentication page, where users set up 2FA and manage their recovery codes and passkeys,
- the {guilabel}`Passkey` button on the login form.

The frontend never decides whether a code is valid, and it never stores a secret.
It sends what the user types to the REST API and shows the answer.
The authenticator key leaves the server only during a setup, in the QR code and as the key to type in by hand.

## Why replace the login form

Volto's own login form sends the password to `@login` and expects a token back.
With 2FA, `@login` answers differently: after a correct password it asks for a code first.
Volto's form doesn't know that answer, so Volto MFA replaces the `/login` route with its own form.
The password step looks and works like Volto's form, so users see no difference until the code step.
The {doc}`about-the-login` page follows a login step by step.

Once the backend sends a token, Volto MFA hands it to Volto in the same way as Volto's own login does.
From then on, Volto doesn't know that 2FA was involved: the session, the toolbar and logging out work as before.

## Same features as Classic UI

pas.plugins.tfa started as an add-on for Classic UI.
Volto MFA was built to give Volto users the same features, with the same rules:

- Each code works once, and after 5 wrong codes all codes are refused for 15 minutes.
- Recovery codes for a lost phone: see {doc}`about-recovery-codes`.
- {guilabel}`Remember this device for 30 days`, if the site allows it: see {doc}`about-remembering-a-device`.
- 2FA can be optional, or required for everybody: see {doc}`about-optional-and-required`.

Passkeys went the other way: Volto MFA was the first frontend for them.
Classic UI has no passkey pages yet.
See {doc}`about-passkeys`.

Because both frontends use the same backend, a site can switch from Classic UI to Volto without asking users to set up 2FA again.
Their keys, recovery codes and passkeys stay on the backend.
