---
myst:
  html_meta:
    "description": "The trade-off behind \"Remember this device for 30 days\", and when a remembered device is forgotten"
    "property=og:description": "The trade-off behind \"Remember this device for 30 days\", and when a remembered device is forgotten"
    "property=og:title": "About remembering a device"
    "keywords": "Volto MFA, remember this device, trusted device, cookie, two-factor authentication"
---

# About remembering a device

## Fewer codes, a little less security

Entering a code at every login protects best, and it also annoys most.
Editors who log in several times a day on the same laptop start to see 2FA as a chore.
Users who see it as a chore look for ways around it, or ask for it to be turned off.

{guilabel}`Remember this device for 30 days` is the middle ground.
When the user ticks it in the code step, that browser on that device needs only the password for the next 30 days.
On any other device, the code step stays.

```{image} /_static/images/code-step.png
:alt: The code step with the option "Remember this device for 30 days" below the Code field.
:width: 408px
```

The trade-off is clear: during those 30 days, that device is the second factor instead of the phone.
Someone who has the password _and_ the device can log in without a code.
On a personal laptop with its own login, that is a small risk.
On a shared computer in an office or a library, it removes 2FA for the next person.

That is why the option is off until an administrator turns it on, in the Two-factor authentication control panel.
Sites with many shared computers, or with accounts that need the most protection, are better off leaving it off.
When it is off, the checkbox doesn't appear at all.

## How the device is remembered

The backend sets a cookie on the device, and the browser sends it with the next password step.
The cookie holds the user id and an end date, and a signature made with a secret of the site and the user's 2FA key.
The browser can't change the date or the user without breaking the signature.

The cookie is only read by the server (`HttpOnly`), so scripts in the page can't copy it.
It is sent only over HTTPS when the site uses HTTPS.

## When a remembered device is forgotten

Because the user's 2FA key is part of the signature, every remembered device is forgotten at once when that key changes or goes away:

- the user turns 2FA off, or sets it up again,
- the user resets 2FA for a new phone,
- an administrator turns off 2FA for the user.

Turning the setting off in the control panel also stops all remembered devices from skipping the code step.

So a user who loses a laptop has a simple answer: reset 2FA, and every device that was remembered asks for a code again.
Deleting the cookies in the browser has the same effect for that one browser.

Passkeys are a different answer to the same wish for fewer codes.
They are not tied to a time limit, and they replace the password as well.
See {doc}`about-passkeys`.
