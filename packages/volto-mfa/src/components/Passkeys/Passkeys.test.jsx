import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import Passkeys from './Passkeys';

const buffer = (text) => new TextEncoder().encode(text).buffer;

const options = {
  challenge: 'AQID',
  rp: { id: 'localhost', name: 'Plone' },
  user: { id: 'dXNlcg', name: 'jane', displayName: 'Jane' },
  excludeCredentials: [{ id: 'b2xk', type: 'public-key' }],
};

const passkey = {
  id: 'Y3JlZA',
  name: 'MacBook',
  created: 1767139200,
  last_used: null,
};

// Answers the REST API requests in order, like Volto's api middleware.
const renderPasskeys = (responses) => {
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
    intl: { locale: 'en', messages: {} },
  });
  render(
    <Provider store={store}>
      <Passkeys />
    </Provider>,
  );
  return store;
};

const requests = (store) =>
  store
    .getActions()
    .filter((action) => action.request)
    .map(({ request }) => [request.op, request.path, request.data]);

const unauthorized = () =>
  Object.assign(new Error('Unauthorized'), { status: 401 });

const fillIn = () => {
  fireEvent.change(screen.getByLabelText('Name'), {
    target: { value: 'MacBook' },
  });
  fireEvent.change(screen.getByLabelText(/Your password/), {
    target: { value: 'secret' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Add a passkey' }));
};

beforeEach(() => {
  window.PublicKeyCredential = function PublicKeyCredential() {};
  navigator.credentials = {
    create: vi.fn().mockResolvedValue({
      id: 'Y3JlZA',
      rawId: buffer('cred'),
      type: 'public-key',
      getClientExtensionResults: () => ({}),
      response: {
        clientDataJSON: buffer('{}'),
        attestationObject: buffer('att'),
        getTransports: () => ['internal', 'hybrid'],
      },
    }),
  };
});

afterEach(() => {
  delete window.PublicKeyCredential;
  delete navigator.credentials;
});

describe('Passkeys', () => {
  it('lists the passkeys', async () => {
    renderPasskeys([{ items: [passkey] }]);
    expect(await screen.findByText('MacBook')).toBeInTheDocument();
    expect(screen.getByText('Never')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove MacBook' }),
    ).toBeInTheDocument();
  });

  it('adds a passkey after the password', async () => {
    const store = renderPasskeys([
      { items: [] },
      { options, challenge: 'signed' },
      passkey,
      { items: [passkey] },
    ]);
    expect(
      await screen.findByText('You have no passkeys yet.'),
    ).toBeInTheDocument();
    fillIn();
    expect(await screen.findByText('MacBook')).toBeInTheDocument();
    expect(screen.getByText(/The passkey is added/)).toBeInTheDocument();
    const { publicKey } = navigator.credentials.create.mock.calls[0][0];
    const bytes = (value) => Array.from(new Uint8Array(value));
    expect(bytes(publicKey.user.id)).toEqual(bytes(buffer('user')));
    expect(bytes(publicKey.excludeCredentials[0].id)).toEqual(
      bytes(buffer('old')),
    );
    expect(requests(store)).toEqual([
      ['get', '@passkeys', undefined],
      ['post', '@passkeys/options', { password: 'secret' }],
      [
        'post',
        '@passkeys',
        {
          challenge: 'signed',
          name: 'MacBook',
          credential: {
            id: 'Y3JlZA',
            rawId: 'Y3JlZA',
            type: 'public-key',
            clientExtensionResults: {},
            response: {
              clientDataJSON: 'e30',
              attestationObject: 'YXR0',
              transports: ['internal', 'hybrid'],
            },
          },
        },
      ],
      ['get', '@passkeys', undefined],
    ]);
  });

  it('says when the password is wrong', async () => {
    renderPasskeys([{ items: [] }, unauthorized()]);
    await screen.findByText('You have no passkeys yet.');
    fillIn();
    expect(
      await screen.findByText('The password is not valid.'),
    ).toBeInTheDocument();
    expect(navigator.credentials.create).not.toHaveBeenCalled();
  });

  it('says when this device has a passkey already', async () => {
    navigator.credentials.create.mockRejectedValue(
      new DOMException('Excluded', 'InvalidStateError'),
    );
    renderPasskeys([{ items: [passkey] }, { options, challenge: 'signed' }]);
    await screen.findByText('MacBook');
    fillIn();
    expect(
      await screen.findByText(
        'This device already has a passkey for this site.',
      ),
    ).toBeInTheDocument();
  });

  it('removes a passkey', async () => {
    const store = renderPasskeys([
      { items: [passkey] },
      undefined,
      { items: [] },
    ]);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Remove MacBook' }),
    );
    expect(
      await screen.findByText(/The passkey is removed/),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByText('MacBook')).not.toBeInTheDocument(),
    );
    expect(requests(store)[1]).toEqual(['del', '@passkeys/Y3JlZA', undefined]);
  });
});
