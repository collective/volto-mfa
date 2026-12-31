---
myst:
  html_meta:
    "description": "Add two-factor authentication to a Plone 6 site with a Volto frontend, with pas.plugins.tfa and Volto MFA"
    "property=og:description": "Add two-factor authentication to a Plone 6 site with a Volto frontend, with pas.plugins.tfa and Volto MFA"
    "property=og:title": "Install two-factor authentication in Plone with Volto"
    "keywords": "Volto MFA, pas.plugins.tfa, install, two-factor authentication, Cookieplone, ++api++, passkeys"
---

# Install two-factor authentication in Plone with Volto

This guide shows you how to add two-factor authentication to a Plone site with a Volto frontend.
It needs two packages: [pas.plugins.tfa](https://github.com/collective/pas.plugins.tfa) in the backend, and Volto MFA in the frontend.
{doc}`../concepts/about-two-factor-authentication` explains why it takes both.

The steps use the layout of a project made with [Cookieplone](https://github.com/plone/cookieplone), with a `backend` and a `frontend` folder.
If your project is organised differently, make the same changes in the files that play the same part.

You need:

- Plone 6.0, 6.1 or 6.2, with `plone.restapi` and `plone.volto`,
- Volto 19.

## Add pas.plugins.tfa to the backend

1.  Add `pas.plugins.tfa` to the `dependencies` in {file}`backend/pyproject.toml`:

    ```toml
    dependencies = [
        "Products.CMFPlone",
        "plone.api",
        "plone.restapi",
        "plone.volto",
        "pas.plugins.tfa",
    ]
    ```

    pas.plugins.tfa registers its ZCML through `plone.autoinclude`, so you don't need to include it in a ZCML file.

2.  To install it with your project's own profile, add it to the dependencies in {file}`backend/src/<your_package>/profiles/default/metadata.xml`:

    ```xml
    <dependencies>
      <dependency>profile-plone.volto:default</dependency>
      <dependency>profile-pas.plugins.tfa:default</dependency>
    </dependencies>
    ```

    New sites then get pas.plugins.tfa when the profile of your package is installed.

3.  Install the backend again, and restart it:

    ```shell
    make backend-install
    make backend-start
    ```

## Install pas.plugins.tfa in an existing site

A profile dependency is only applied when your package is installed, so a site that already exists doesn't get it.
If your site already exists, install the add-on by hand:

1.  Go to {menuselection}`Site Setup --> Add-ons`.
2.  Find {guilabel}`pas.plugins.tfa` under {guilabel}`Available`, and select {guilabel}`Install`.

The add-on moves to {guilabel}`Installed`.
Installing it changes nothing for users yet: 2FA is optional, and nobody has set it up.

## Add Volto MFA to the frontend

1.  Add `@plone-collective/volto-mfa` to the `dependencies` of your project's add-on, in {file}`frontend/packages/<your-addon>/package.json`, and to its `addons`:

    ```json
    "dependencies": {
        "@plone-collective/volto-mfa": "*"
    },
    "addons": [
        "@plone-collective/volto-mfa"
    ],
    ```

    If your project lists its add-ons in {file}`volto.config.js` instead, add it there:

    ```javascript
    const addons = ['@plone-collective/volto-mfa'];
    ```

2.  Install the frontend again, and restart it:

    ```shell
    make frontend-install
    make frontend-start
    ```

Volto MFA replaces the `/login` route and adds the `/two-factor-authentication` page.
It needs no configuration.

## Serve the REST API on the host name of the frontend

Passkeys are bound to the host name of the site URL that the backend sees.
For passkeys to work, the browser must reach the REST API through `++api++` on the same host name as the frontend, and the backend must see that host name as its site URL.

-   **Local development:** Volto's development server does this for a site at `http://localhost:8080/Plone`. If your site is elsewhere, set `RAZZLE_DEV_PROXY_API_PATH` to its address. Don't set `RAZZLE_API_PATH` to the backend's own address.
-   **Behind a web server or proxy:** send `/++api++` to the backend with a virtual host rewrite that names the public host. The `docker-compose.yml` of a Cookieplone project does this with Traefik:

    ```text
    /VirtualHostBase/https/<your-host>:443/Plone/++api++/VirtualHostRoot
    ```

To check it, request the site root through `++api++` on the public address, and compare its `@id` with that address:

```shell
curl -s -H 'Accept: application/json' https://<your-host>/++api++/ | python3 -c 'import json, sys; print(json.load(sys.stdin)["@id"])'
```

It must print `https://<your-host>`, without `++api++`, a port or the backend's own address.
If it shows another address, passkeys can't be added on this site, but codes from an authenticator app still work.

## Check the installation

1.  Open `https://<your-host>/login`.
    The login form shows {guilabel}`Log in with a passkey` next to {guilabel}`Log in`, in browsers that support passkeys.
2.  Log in, and open the personal tools menu.
    It has an item {guilabel}`Two-factor authentication`, which opens `https://<your-host>/two-factor-authentication`.
3.  As a site administrator, go to {menuselection}`Site Setup --> Users`.
    The {guilabel}`Two-factor authentication` control panel is there, with 2FA set to {guilabel}`Optional`.

## Next steps

The control panel decides whether users choose 2FA themselves or must set it up, and whether they may skip the code step on a remembered device.
Before you change those settings, read {doc}`../concepts/about-optional-and-required` and {doc}`../concepts/about-remembering-a-device`.
