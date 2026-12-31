/**
 * The logged-in user's 2FA: set it up, make new recovery codes, turn it off.
 */
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Redirect, useLocation } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { Container, Message } from 'semantic-ui-react';

import Icon from '@plone/volto/components/theme/Icon/Icon';
import Toolbar from '@plone/volto/components/manage/Toolbar/Toolbar';
import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import { getBaseUrl } from '@plone/volto/helpers/Url/Url';
import { useClient } from '@plone/volto/hooks/client/useClient';
import backSVG from '@plone/volto/icons/back.svg';

import { getTwoFactorStatus, twoFactorAction } from '../../actions';
import Passkeys from '../Passkeys/Passkeys';
import QRCodeSetup from '../QRCodeSetup/QRCodeSetup';
import RecoveryCodes from '../RecoveryCodes/RecoveryCodes';
import messages, { codeErrorMessage } from '../messages';
import TwoFactorOff from './TwoFactorOff';
import TwoFactorOn from './TwoFactorOn';
import './TwoFactorAuthentication.css';

/** What the page shows: null while the status is loading. */
const currentView = (status, codes, setup) => {
  if (!status) return null;
  if (codes) return 'codes';
  if (setup) return 'setup';
  return status.enabled ? 'on' : 'off';
};

const TwoFactorAuthentication = () => {
  const intl = useIntl();
  const dispatch = useDispatch();
  const isClient = useClient();
  const { pathname } = useLocation();
  const token = useSelector((state) => state.userSession.token);
  const [status, setStatus] = useState(null);
  // The new secret while setting up, or a new set of recovery codes.
  const [setup, setSetup] = useState(null);
  const [codes, setCodes] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    () => dispatch(getTwoFactorStatus()).then(setStatus),
    [dispatch],
  );

  useEffect(() => {
    if (token) load();
  }, [token, load]);

  if (!token) {
    return <Redirect to="/login?return_url=/two-factor-authentication" />;
  }

  const run = (action, value) => {
    setLoading(true);
    setMessage(null);
    return dispatch(twoFactorAction(action, value)).finally(() =>
      setLoading(false),
    );
  };

  const showError = (text) => () => setMessage({ negative: true, text });
  const showCodeError = (error) =>
    setMessage({ negative: true, text: codeErrorMessage(error) });

  const startSetup = () =>
    run('setup').then(setSetup).catch(showError(messages.failed));

  // With 2FA required: set it up again with a new key, after a valid code.
  const reset = (code) =>
    run('setup', code).then(setSetup).catch(showCodeError);

  const verify = (value) =>
    run('verify', value)
      .then((result) => {
        setSetup(null);
        setCodes(result.recovery_codes);
        load();
      })
      .catch(showCodeError);

  // A session is not enough to replace the codes: a code is needed too.
  const newCodes = (code) =>
    run('recovery-codes', code)
      .then((result) => setCodes(result.recovery_codes))
      .catch(showCodeError);

  const turnOff = (code) =>
    run('disable', code)
      .then(() => {
        setMessage({ positive: true, text: messages.turnedOff });
        load();
      })
      .catch((error) =>
        setMessage({
          negative: true,
          text:
            error?.status === 429 ? messages.tooManyCodes : messages.stillOn,
        }),
      );

  const view = currentView(status, codes, setup);

  return (
    <Container id="page-two-factor-authentication">
      <Helmet title={intl.formatMessage(messages.title)} />
      <h1 className="documentFirstHeading">
        {intl.formatMessage(messages.title)}
      </h1>
      {message && (
        <Message positive={message.positive} negative={message.negative}>
          {intl.formatMessage(message.text)}
        </Message>
      )}

      {view === 'codes' && (
        <>
          <p className="lead">{intl.formatMessage(messages.isOn)}</p>
          <RecoveryCodes codes={codes} onContinue={() => setCodes(null)} />
        </>
      )}
      {view === 'setup' && (
        <>
          {status.enabled && (
            <p className="lead">{intl.formatMessage(messages.resetPending)}</p>
          )}
          <QRCodeSetup
            qrCode={setup.qr_code}
            secret={setup.secret}
            onSubmit={verify}
            onCancel={() => setSetup(null)}
            loading={loading}
          />
        </>
      )}
      {view === 'on' && (
        <TwoFactorOn
          status={status}
          loading={loading}
          onNewCodes={newCodes}
          onReset={reset}
          onTurnOff={turnOff}
        />
      )}
      {view === 'off' && (
        <TwoFactorOff
          required={status.required}
          loading={loading}
          onSetUp={startSetup}
        />
      )}
      {(view === 'on' || view === 'off') && <Passkeys />}
      {isClient &&
        createPortal(
          <Toolbar
            pathname={pathname}
            hideDefaultViewButtons
            inner={
              <Link to={getBaseUrl(pathname) || '/'} className="item">
                <Icon
                  name={backSVG}
                  className="contents circled"
                  size="30px"
                  title={intl.formatMessage(messages.back)}
                />
              </Link>
            }
          />,
          document.getElementById('toolbar'),
        )}
    </Container>
  );
};

export default TwoFactorAuthentication;
