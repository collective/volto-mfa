import { fireEvent, render, screen } from '@testing-library/react';
import configureStore from 'redux-mock-store';
import { Provider } from 'react-intl-redux';
import { MemoryRouter } from 'react-router-dom';
import TwoFactorAuthentication from './TwoFactorAuthentication';

vi.mock('@plone/volto/components/manage/Toolbar/Toolbar', () => ({
  default: ({ inner }) => <div id="mock-toolbar">{inner}</div>,
}));

// Tested on its own, with its own requests.
vi.mock('../Passkeys/Passkeys', () => ({
  default: () => <div id="mock-passkeys" />,
}));

beforeEach(() => {
  const toolbar = document.createElement('div');
  toolbar.id = 'toolbar';
  document.body.append(toolbar);
});

afterEach(() => document.getElementById('toolbar').remove());

const status = {
  enabled: false,
  required: false,
  can_turn_off: true,
  recovery_codes_left: 0,
  remember_device: false,
};

// Answers the REST API requests in order, like Volto's api middleware.
const renderPage = (responses) => {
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
    userSession: { token: 'abc' },
    intl: { locale: 'en', messages: {} },
  });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <TwoFactorAuthentication />
      </MemoryRouter>
    </Provider>,
  );
  return store;
};

const requests = (store) =>
  store
    .getActions()
    .filter((action) => action.request)
    .map(({ request }) => [request.op, request.path, request.data]);

describe('TwoFactorAuthentication', () => {
  it('shows the toolbar', async () => {
    renderPage([status]);
    expect(
      await screen.findByRole('button', { name: 'Set up 2FA' }),
    ).toBeInTheDocument();
    const toolbar = document.getElementById('toolbar');
    expect(toolbar.querySelector('#mock-toolbar')).not.toBeNull();
    expect(toolbar.querySelector('a[href="/"]')).not.toBeNull();
    expect(document.getElementById('mock-passkeys')).not.toBeNull();
  });

  it('sets up 2FA', async () => {
    const store = renderPage([
      status,
      {
        qr_code: 'otpauth://totp/jane@example.org?secret=ABCDEF',
        secret: 'ABCDEF',
      },
      { recovery_codes: ['abcde-fghjk'] },
      { ...status, enabled: true, recovery_codes_left: 1 },
    ]);
    fireEvent.click(await screen.findByRole('button', { name: 'Set up 2FA' }));
    expect(await screen.findByText('ABCDEF')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Code'), {
      target: { value: '123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Verify' }));
    expect(await screen.findByText(/abcde-fghjk/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('I have stored my recovery codes'));
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(
      await screen.findByRole('button', { name: 'Turn off 2FA' }),
    ).toBeInTheDocument();
    expect(requests(store)).toEqual([
      ['get', '@tfa', undefined],
      ['post', '@tfa/setup', {}],
      ['post', '@tfa/verify', { code: '123456' }],
      ['get', '@tfa', undefined],
    ]);
  });

  it('resets 2FA when it is required', async () => {
    const store = renderPage([
      { ...status, enabled: true, required: true, can_turn_off: false },
      {
        qr_code: 'otpauth://totp/jane@example.org?secret=NEWKEY',
        secret: 'NEWKEY',
      },
    ]);
    const input = await screen.findByLabelText(/To reset two-factor/);
    expect(
      screen.queryByRole('button', { name: 'Turn off 2FA' }),
    ).not.toBeInTheDocument();
    fireEvent.change(input, { target: { value: 'abcde-fghjk' } });
    fireEvent.click(screen.getByRole('button', { name: 'Reset 2FA' }));
    expect(await screen.findByText('NEWKEY')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Your current authenticator app keeps working until you enter a valid code from the new one.',
      ),
    ).toBeInTheDocument();
    expect(requests(store)[1]).toEqual([
      'post',
      '@tfa/setup',
      { code: 'abcde-fghjk' },
    ]);
  });

  it('keeps 2FA on after a wrong code', async () => {
    renderPage([
      { ...status, enabled: true, recovery_codes_left: 10 },
      new Error('Bad Request'),
    ]);
    fireEvent.change(await screen.findByLabelText(/To turn off/), {
      target: { value: '000000' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Turn off 2FA' }));
    expect(
      await screen.findByText(
        'The code is not valid. Two-factor authentication is still on.',
      ),
    ).toBeInTheDocument();
  });

  it('makes new recovery codes after a code', async () => {
    const store = renderPage([
      { ...status, enabled: true, recovery_codes_left: 2 },
      { recovery_codes: ['abcde-fghjk'] },
    ]);
    fireEvent.change(await screen.findByLabelText(/To make new recovery/), {
      target: { value: '123456' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Make new recovery codes' }),
    );
    expect(await screen.findByText(/abcde-fghjk/)).toBeInTheDocument();
    expect(requests(store)[1]).toEqual([
      'post',
      '@tfa/recovery-codes',
      { code: '123456' },
    ]);
  });

  it('says when there were too many wrong codes', async () => {
    renderPage([
      { ...status, enabled: true, recovery_codes_left: 2 },
      Object.assign(new Error('Too Many Requests'), { status: 429 }),
    ]);
    fireEvent.change(await screen.findByLabelText(/To make new recovery/), {
      target: { value: '000000' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Make new recovery codes' }),
    );
    expect(
      await screen.findByText('Too many wrong codes. Try again in 15 minutes.'),
    ).toBeInTheDocument();
  });

  it('keeps the input of each form', async () => {
    renderPage([
      { ...status, enabled: true, recovery_codes_left: 2 },
      new Error('Bad Request'),
    ]);
    const recovery = await screen.findByLabelText(/To make new recovery/);
    const turnOff = screen.getByLabelText(/To turn off/);
    fireEvent.change(turnOff, { target: { value: '000000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Turn off 2FA' }));
    await screen.findByText(
      'The code is not valid. Two-factor authentication is still on.',
    );
    expect(turnOff).toHaveValue('000000');
    expect(recovery).toHaveValue('');
  });
});
