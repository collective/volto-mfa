---
myst:
  html_meta:
    "description": "What changes when a site makes two-factor authentication required, and how to get there without locking users out"
    "property=og:description": "What changes when a site makes two-factor authentication required, and how to get there without locking users out"
    "property=og:title": "About optional and required two-factor authentication"
    "keywords": "Volto MFA, required, optional, policy, reset, control panel, two-factor authentication"
---

# About optional and required two-factor authentication

A site can leave 2FA to each user, or require it from everybody.
That is the first setting in the {guilabel}`Two-factor authentication` control panel, under {menuselection}`Site Setup --> Users`.
Volto shows this control panel from the REST API, so Volto MFA doesn't need its own.

```{image} /_static/images/controlpanel.png
:alt: The Two-factor authentication control panel: the "Two-factor authentication" choice set to Optional, "Allow users to remember a device for 30 days" ticked, and "Warn users to enable 2FA to improve security after login, if not enabled" not ticked.
```

## Optional, each user chooses

With 2FA optional, nothing changes for a user until they choose to.
{guilabel}`Two-factor authentication` in the personal tools menu opens the page where they set it up.

```{image} /_static/images/tfa-setup.png
:alt: Setting up 2FA: a QR code, the steps "Scan the QR code with an authenticator app on your phone" and "Enter the code that the app shows, to confirm it works", the key to type in under "Can't scan the QR code?", a Code field and the buttons "Verify" and "Cancel".
```

2FA is not on after the QR code is shown, but after the user enters a valid code from the app.
That confirmation is the safety net of the whole setup.
A user who scanned the code with the wrong app, or not at all, would otherwise be locked out at the next login.
A key that was never confirmed can't lock anybody out.

On this site, the user can also turn 2FA off again, with a code from the app.
The code makes sure that the person turning it off has the phone, and not only a logged-in browser.

Optional 2FA protects the users who care, and leaves the others as exposed as before.
For many sites, that is a reasonable place to stay.
Sites where one account can do real damage, such as editors who publish or administrators, usually want more.

## Required for everybody

With 2FA required, a user without 2FA can't skip it.
After the password, the login shows the QR code instead of the code step, and the user only gets in after entering a valid code from the new app.
They get their recovery codes right away, before they are logged in.

Two things change on the Two-factor authentication page.

```{image} /_static/images/tfa-required.png
:alt: The Two-factor authentication page with 2FA required: "Two-factor authentication is required on this site, so it can't be turned off", the Recovery codes section, and a Reset section with a field and the "Reset 2FA" button.
```

**Turning off is gone.**
If users could turn 2FA off, required would only mean required until the first click on a button.

**Reset takes its place.**
Users still change phones, so they need a way to move 2FA to a new one.
{guilabel}`Reset 2FA` asks for a code from the current app, or a recovery code when the phone is lost, and then shows a QR code with a new key.
The old key keeps working until the user enters a valid code from the new one.
So a user who stops halfway, or scans the wrong code, can still log in with the old phone.
At no moment during a reset is the account without a second factor.

## Getting from optional to required

Switching to required on the day the add-on is installed locks every user out who doesn't have an authenticator app at hand.
They can't log in, because they now have to set up 2FA, and they can't set it up without the app.
Some will manage on the spot, others will call for help, and some will give up.

A gradual path works better, and the README of pas.plugins.tfa proposes one:

1. Install with 2FA optional. Users who care find {guilabel}`Two-factor authentication` in the personal tools menu and set it up.
2. After 2 weeks, turn on {guilabel}`Warn users to enable 2FA to improve security after login, if not enabled`.
3. After 2 months, switch to required. The users who still don't have 2FA set it up at their next login, and by then they have had months to get an app.

```{note}
The warning after login of step 2 is shown by Classic UI.
Volto MFA doesn't show it yet, so on a Volto site this step needs another way to reach users, such as a news item or an email.
```

## Administrators

An administrator can turn off 2FA for one user, in the user management of the site, for a user who has lost both phone and recovery codes.
That removes the user's key, recovery codes and passkeys.
On a site with 2FA required, the user sets it up again at the next login.

The administrator should be sure that the person asking is that user, for example by calling them on a known number.
Otherwise this is the easiest way around 2FA: not attacking the software, but asking a helpful person.
