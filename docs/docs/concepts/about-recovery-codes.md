---
myst:
  html_meta:
    "description": "Why Volto MFA gives recovery codes, why it shows them only once, and why new codes need a code"
    "property=og:description": "Why Volto MFA gives recovery codes, why it shows them only once, and why new codes need a code"
    "property=og:title": "About recovery codes"
    "keywords": "Volto MFA, recovery codes, lost phone, two-factor authentication"
---

# About recovery codes

## The problem they solve

Two-factor authentication ties a login to a phone.
Phones get lost, stolen, broken or replaced, and a new phone doesn't always get the authenticator app's accounts.
Without a way back in, a lost phone means a locked account.
Then the user has to find an administrator, and the administrator has to decide whether the person asking is really that user.

Recovery codes move that way back into the user's own hands.
Right after setting up 2FA, the user gets 10 codes.
Each one works once, in the same field as the code from the app.
A user who loses the phone logs in with a recovery code.

What comes next depends on the site.
When 2FA is required, the user resets 2FA for the new phone with another recovery code, on the Two-factor authentication page.
When 2FA is optional, turning 2FA off needs a code from the app itself, so the user can keep logging in with recovery codes but needs an administrator to move 2FA to a new phone.

## Shown once, at the moment they matter

```{image} /_static/images/recovery-codes.png
:alt: The recovery codes page: a list of 10 codes such as 3u5ms-t3j25, "Download" and "Copy" buttons, the checkbox "I have stored my recovery codes" and a disabled "Continue" button.
```

The codes appear right after the code that switched 2FA on, or after making a new set, and never again.
The backend stores only a salted hash of each code, as for passwords, so it can check a code but can't show it.
Someone who gets a copy of the database doesn't get usable recovery codes from it.

That is also why the page insists.
{guilabel}`Continue` stays disabled until the user ticks {guilabel}`I have stored my recovery codes`.
A checkbox can't check that the codes were saved, but it makes the user stop and read the sentence above it.
A user who skips this step only finds out the day the phone is gone, which is too late.

{guilabel}`Download` saves the codes as a text file and {guilabel}`Copy` puts them on the clipboard, ready for a password manager.
The codes are made to survive paper too: they leave out characters that look alike, such as `0` and `o` or `1` and `l`.
Dashes, spaces and capitals don't matter when the user types one.

## Recovery codes are a second key, not a backup of the first

A recovery code is as strong as a code from the app, so it deserves the same care as the phone.
Codes kept in the same place as the password, for example in the same password manager, are less of a second factor.
That is still often the right trade-off: the codes are rarely needed, and losing them hurts more than a slightly weaker second factor.
Each user decides that for themselves, so Volto MFA only suggests a password manager and doesn't prescribe one.

## Running out, and making new codes

```{image} /_static/images/tfa-on.png
:alt: The Two-factor authentication page with 2FA on: "You have 10 recovery codes left", a field and the "Make new recovery codes" button, and the "Turn off" section.
```

The Two-factor authentication page shows how many codes are left.
A user who has used a few, or who suspects someone saw the list, makes a new set.
The new set replaces the old one completely: the old codes stop working, used or not.
Keeping old codes valid next to new ones would leave codes in circulation that the user may have forgotten about.

Making new codes asks for a code from the app, or one of the recovery codes.
A logged-in session is not enough.
Someone who finds a computer that is still logged in could otherwise make a new set and walk away with a way to log in later, without ever touching the phone.

## When the codes are gone too

A user who has lost both the phone and the recovery codes can't get back in alone.
An administrator can turn off 2FA for that user in the user management of the site.
That removes the key, the recovery codes and the passkeys of the user.
If 2FA is required on the site, the user sets it up again at the next login.

Recovery codes exist to make that call to the administrator rare.
