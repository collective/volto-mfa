---
myst:
  html_meta:
    "description": "Two-factor authentication for Volto, with pas.plugins.tfa"
    "property=og:description": "Two-factor authentication for Volto, with pas.plugins.tfa"
    "property=og:title": "Volto MFA"
    "keywords": "Volto MFA, documentation, Two-factor authentication for Volto, with pas.plugins.tfa"
---

# Volto MFA

Volto MFA adds two-factor authentication (2FA) to the Volto frontend of {term}`Plone`.
After the password, users enter a code from an authenticator app on their phone, or log in with a {term}`passkey` instead of password and code.
The checks themselves run on the backend, in [pas.plugins.tfa](https://github.com/collective/pas.plugins.tfa).

```{image} /_static/images/code-step.png
:alt: The code step after the password: a Code field for the code from the authenticator app, the option "Remember this device for 30 days" and a "Verify" button.
:width: 408px
```

New to the add-on?
Start with {doc}`concepts/about-two-factor-authentication`, which explains what the add-on does and how it works together with the backend.

This documentation follows the [Diátaxis](https://diataxis.fr/) framework.

```{toctree}
:caption: Concepts
:maxdepth: 2
:hidden: true

concepts/index
```

```{toctree}
:caption: Tutorials
:maxdepth: 2
:hidden: true

tutorials/index
```

```{toctree}
:caption: How to guides
:maxdepth: 2
:hidden: true

how-to-guides/index
```

```{toctree}
:caption: Reference
:maxdepth: 2
:hidden: true

reference/index
```

```{toctree}
:caption: Appendices
:maxdepth: 2
:hidden: true

glossary
genindex
```
