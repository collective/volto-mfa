# Volto MFA (@plone-collective/volto-mfa)

Two-factor authentication for Volto, with pas.plugins.tfa

[![npm](https://img.shields.io/npm/v/@plone-collective/volto-mfa)](https://www.npmjs.com/package/@plone-collective/volto-mfa)
[![](https://img.shields.io/badge/-Storybook-ff4785?logo=Storybook&logoColor=white&style=flat-square)](https://collective.github.io/volto-mfa/)
[![CI](https://github.com/collective/volto-mfa/actions/workflows/main.yml/badge.svg)](https://github.com/collective/volto-mfa/actions/workflows/main.yml)

## Features

Two-factor authentication (2FA) with an authenticator app, for Volto sites
with [pas.plugins.tfa](https://github.com/collective/pas.plugins.tfa) on the
backend. It has the same features as the Classic UI of pas.plugins.tfa:

- **Login**: after the password, users with 2FA enter the code from their
  authenticator app, or one of their recovery codes. When 2FA is required on
  the site, users without it see a QR code and can only continue after
  entering a valid code.
- **Recovery codes**: after setting up 2FA, users get recovery codes, which
  they can download or copy. "Continue" only works after ticking "I have
  stored my recovery codes".
- **Remember this device for 30 days**: a checkbox in the code step, when the
  site allows it.
- **Log in with a passkey**: a Passkey button on the login form. The browser
  offers the passkeys it has for the site, and after the fingerprint, face or
  device PIN the user is logged in, without password and code. On a Mac this goes
  straight to Touch ID. Users add and remove passkeys on the Two-factor
  authentication page, after entering their password.
- **Two-factor authentication page** (`/two-factor-authentication`): set up
  2FA, make new recovery codes, turn 2FA off with a valid code, and manage
  passkeys. When 2FA
  is required, users can't turn it off, but can reset it with a new key for a
  new phone.
- The settings (2FA optional or required, remember this device) are in the
  "Two-factor authentication" control panel, which Volto shows from the REST
  API.

The add-on replaces Volto's `/login` route.

## Installation

The add-on works with Volto 19 and a backend with pas.plugins.tfa installed.

Add `@plone-collective/volto-mfa` to your `package.json`:

```json
"dependencies": {
    "@plone-collective/volto-mfa": "*"
}
```

Add `@plone-collective/volto-mfa` to your `volto.config.js`:

```javascript
const addons = ['@plone-collective/volto-mfa'];
```

## Test installation

Visit http://localhost:3000/login in a browser and log in. After logging in, http://localhost:3000/two-factor-authentication shows the 2FA settings of your account.


## Development

The development of this add-on is done in isolation using pnpm workspaces and `mrs-developer`, so it only works with pnpm.


### Prerequisites ✅

-   An [operating system](https://6.docs.plone.org/install/create-project-cookieplone.html#prerequisites-for-installation) that runs all the requirements mentioned.
-   [nvm](https://6.docs.plone.org/install/create-project-cookieplone.html#nvm)
-   [Node.js and pnpm](https://6.docs.plone.org/install/create-project.html#node-js) 24
-   [Make](https://6.docs.plone.org/install/create-project-cookieplone.html#make)
-   [Git](https://6.docs.plone.org/install/create-project-cookieplone.html#git)
-   [Docker](https://docs.docker.com/get-started/get-docker/) (optional)

### Installation 🔧

1.  Clone this repository, then change your working directory.

    ```shell
    git clone git@github.com:collective/volto-mfa.git
    cd volto-mfa
    ```

2.  Install this code base.

    ```shell
    make install
    ```


### Make convenience commands

Run `make help` to list the available commands.

```text
help                             Show this help
install                          Installs the add-on in a development environment
start                            Starts Volto, allowing reloading of the add-on during development
build                            Build a production bundle for distribution of the project with the add-on
i18n                             Sync i18n
ci-i18n                          Check if i18n is not synced
format                           Format codebase
lint                             Lint, or catch and remove problems, in code base
release                          Release the add-on on npmjs.org
release-dry-run                  Dry-run the release of the add-on on npmjs.org
test                             Run unit tests
ci-test                          Run unit tests in CI
backend-docker-start             Starts a Docker-based backend for development
storybook-start                  Start Storybook server on port 6006
storybook-build                  Build Storybook
acceptance-frontend-dev-start    Start acceptance frontend in development mode
acceptance-frontend-prod-start   Start acceptance frontend in production mode
acceptance-backend-start         Start backend acceptance server
ci-acceptance-backend-start      Start backend acceptance server in headless mode for CI
acceptance-test                  Start Cypress in interactive mode
ci-acceptance-test               Run cypress tests in headless mode for CI
```

### Development environment set up

Install package requirements.

```shell
make install
```

### Start developing

Start the backend.

```shell
make backend-docker-start
```

In a separate terminal session, start the frontend.

```shell
make start
```

### Lint code

Run ESlint, Prettier, and Stylelint in analyze mode.

```shell
make lint
```

### Format code

Run ESlint, Prettier, and Stylelint in fix mode.

```shell
make format
```

### i18n

Extract the i18n messages to locales.

```shell
make i18n
```

### Unit tests

Run unit tests.

```shell
make test
```

### Run Cypress tests

Run each of these steps in separate terminal sessions.

In the first session, start the frontend in development mode.

```shell
make acceptance-frontend-dev-start
```

In the second session, start the backend acceptance server.

```shell
make acceptance-backend-start
```

In the third session, start the Cypress interactive test runner.

```shell
make acceptance-test
```

## License

The project is licensed under the MIT license.

## Credits and acknowledgements 🙏

Generated using [Cookieplone (2.0.3)](https://github.com/plone/cookieplone) and [cookieplone-templates (74d2a19)](https://github.com/plone/cookieplone-templates/commit/74d2a19f21f426ebb9c6f60a6d09c7f496364a08) on 2026-12-30 20:31:58.976622. A special thanks to all contributors and supporters!
