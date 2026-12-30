import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { MemoryRouter } from 'react-router-dom';
import config from '@plone/volto/registry';
import Login from './Login';

beforeAll(() => {
  config.settings.nonContentRoutes = [];
});

// Answers the REST API requests in order, like Volto's api middleware.
const renderLogin = (responses) => {
  const queue = [...responses];
  const api = () => (next) => (action) => {
    if (!action.request) return next(action);
    next(action);
    const response = queue.shift();
    return response instanceof Error
      ? Promise.reject(response)
      : Promise.resolve(response);
  };
  const store = configureStore([api])({
    userSession: { token: null },
    intl: { locale: 'en', messages: {} },
  });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <Login location={{ search: '' }} />
      </MemoryRouter>
    </Provider>,
  );
  return store;
};

const requests = (store) =>
  store
    .getActions()
    .filter((action) => action.request)
    .map((action) => action.request.data);

const loggedIn = (store) =>
  store.getActions().find((action) => action.type === 'LOGIN_SUCCESS');

const logInWithPassword = () => {
  fireEvent.change(screen.getByLabelText('Login Name'), {
    target: { value: 'jane' },
  });
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'secret' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
};

const enterCode = (value) => {
  fireEvent.change(screen.getByLabelText('Code'), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: 'Verify' }));
};

describe('Login', () => {
  it('logs in without 2FA', async () => {
    const store = renderLogin([{ token: 'abc' }]);
    logInWithPassword();
    await waitFor(() => expect(loggedIn(store)).toBeTruthy());
    expect(loggedIn(store).result).toEqual({ token: 'abc' });
    expect(requests(store)).toEqual([{ login: 'jane', password: 'secret' }]);
  });

  it('asks for the code', async () => {
    const store = renderLogin([
      { action: 'challenge', type: 'totp', login: 'jane-id' },
      { token: 'abc' },
    ]);
    logInWithPassword();
    expect(
      await screen.findByText(
        'Enter the code from your authenticator app to log in.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText('Login Failed')).not.toBeInTheDocument();
    enterCode('123456');
    await waitFor(() => expect(loggedIn(store)).toBeTruthy());
    expect(requests(store)[1]).toEqual({ login: 'jane-id', otp: '123456' });
  });

  it('shows an error for a wrong code', async () => {
    const store = renderLogin([
      { action: 'challenge', type: 'totp', login: 'jane-id' },
      new Error('Unauthorized'),
    ]);
    logInWithPassword();
    await screen.findByLabelText('Code');
    enterCode('000000');
    expect(
      await screen.findByText('The code is not valid. Enter the current code.'),
    ).toBeInTheDocument();
    expect(loggedIn(store)).toBeFalsy();
  });

  it('says when there were too many wrong codes', async () => {
    renderLogin([
      { action: 'challenge', type: 'totp', login: 'jane-id' },
      Object.assign(new Error('Too Many Requests'), { status: 429 }),
    ]);
    logInWithPassword();
    await screen.findByLabelText('Code');
    enterCode('000000');
    expect(
      await screen.findByText('Too many wrong codes. Try again in 15 minutes.'),
    ).toBeInTheDocument();
  });

  it('sets up 2FA and shows the recovery codes', async () => {
    const store = renderLogin([
      {
        action: 'add',
        type: 'totp',
        login: 'jane-id',
        qr_code: 'otpauth://totp/jane-id@example.org?secret=ABCDEF',
      },
      { token: 'abc', recovery_codes: ['abcde-fghjk'] },
    ]);
    logInWithPassword();
    expect(await screen.findByText('ABCDEF')).toBeInTheDocument();
    enterCode('123456');
    expect(await screen.findByText(/abcde-fghjk/)).toBeInTheDocument();
    expect(loggedIn(store)).toBeFalsy();
    fireEvent.click(screen.getByLabelText('I have stored my recovery codes'));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(loggedIn(store).result).toEqual({ token: 'abc' });
  });

  describe('with a passkey', () => {
    const buffer = (text) => new TextEncoder().encode(text).buffer;

    beforeEach(() => {
      window.PublicKeyCredential = function PublicKeyCredential() {};
      navigator.credentials = {
        get: vi.fn().mockResolvedValue({
          id: 'Y3JlZA',
          rawId: buffer('cred'),
          type: 'public-key',
          authenticatorAttachment: 'platform',
          getClientExtensionResults: () => ({}),
          response: {
            clientDataJSON: buffer('{}'),
            authenticatorData: buffer('auth'),
            signature: buffer('sig'),
            userHandle: buffer('user'),
          },
        }),
      };
    });

    afterEach(() => {
      delete window.PublicKeyCredential;
      delete navigator.credentials;
    });

    it('logs in without password and code', async () => {
      const store = renderLogin([
        {
          options: {
            challenge: 'AQID',
            rpId: 'localhost',
            allowCredentials: [],
          },
          challenge: 'signed',
        },
        { token: 'abc' },
      ]);
      fireEvent.click(
        await screen.findByRole('button', { name: 'Log in with a passkey' }),
      );
      await waitFor(() => expect(loggedIn(store)).toBeTruthy());
      expect(loggedIn(store).result).toEqual({ token: 'abc' });
      const { publicKey } = navigator.credentials.get.mock.calls[0][0];
      expect(Array.from(new Uint8Array(publicKey.challenge))).toEqual([
        1, 2, 3,
      ]);
      expect(requests(store)[1]).toEqual({
        challenge: 'signed',
        credential: {
          id: 'Y3JlZA',
          rawId: 'Y3JlZA',
          type: 'public-key',
          authenticatorAttachment: 'platform',
          clientExtensionResults: {},
          response: {
            clientDataJSON: 'e30',
            authenticatorData: 'YXV0aA',
            signature: 'c2ln',
            userHandle: 'dXNlcg',
          },
        },
      });
    });

    it('shows nothing when the user cancels', async () => {
      navigator.credentials.get.mockRejectedValue(
        new DOMException('Cancelled', 'NotAllowedError'),
      );
      const store = renderLogin([
        { options: { challenge: 'AQID' }, challenge: 'signed' },
      ]);
      fireEvent.click(
        await screen.findByRole('button', { name: 'Log in with a passkey' }),
      );
      await waitFor(() => expect(navigator.credentials.get).toHaveBeenCalled());
      expect(requests(store)).toHaveLength(1);
      expect(loggedIn(store)).toBeFalsy();
    });
  });
});
