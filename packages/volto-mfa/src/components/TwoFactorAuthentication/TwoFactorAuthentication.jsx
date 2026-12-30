/**
 * The logged-in user's 2FA: set it up, make new recovery codes, turn it off.
 */
import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Link, Redirect, useLocation } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { Button, Container, Form, Input, Message } from 'semantic-ui-react';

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
  const [code, setCode] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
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
  const reset = (event) => {
    event.preventDefault();
    run('setup', code)
      .then((result) => {
        setCode('');
        setSetup(result);
      })
      .catch(showCodeError);
  };

  const verify = (value) =>
    run('verify', value)
      .then((result) => {
        setSetup(null);
        setCodes(result.recovery_codes);
        load();
      })
      .catch(showCodeError);

  // A session is not enough to replace the codes: a code is needed too.
  const newCodes = (event) => {
    event.preventDefault();
    run('recovery-codes', recoveryCode)
      .then((result) => {
        setRecoveryCode('');
        setCodes(result.recovery_codes);
      })
      .catch(showCodeError);
  };

  const turnOff = (event) => {
    event.preventDefault();
    run('disable', code)
      .then(() => {
        setCode('');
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
  };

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

      {status && codes && (
        <>
          <p className="lead">{intl.formatMessage(messages.isOn)}</p>
          <RecoveryCodes codes={codes} onContinue={() => setCodes(null)} />
        </>
      )}

      {status && !codes && setup && (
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

      {status && !codes && !setup && status.enabled && (
        <>
          <p className="lead">
            {intl.formatMessage(messages.isOn)}{' '}
            {intl.formatMessage(messages.isOnHelp)}
          </p>
          {status.required && <p>{intl.formatMessage(messages.required)}</p>}
          <h2>{intl.formatMessage(messages.recoveryCodesTitle)}</h2>
          <p>
            {intl.formatMessage(messages.recoveryCodesLeft, {
              count: status.recovery_codes_left,
            })}
          </p>
          <Form onSubmit={newCodes}>
            <Form.Field>
              <label htmlFor="mfa-recovery-code">
                {intl.formatMessage(messages.newRecoveryCodesHelp)}
              </label>
              <Input
                id="mfa-recovery-code"
                autoComplete="one-time-code"
                required
                value={recoveryCode}
                onChange={(event, { value }) => setRecoveryCode(value)}
              />
            </Form.Field>
            <Button type="submit" loading={loading}>
              {intl.formatMessage(messages.newRecoveryCodes)}
            </Button>
          </Form>
          {status.required && (
            <>
              <h2>{intl.formatMessage(messages.resetTitle)}</h2>
              <p>{intl.formatMessage(messages.resetIntro)}</p>
              <Form onSubmit={reset}>
                <Form.Field>
                  <label htmlFor="mfa-reset-code">
                    {intl.formatMessage(messages.resetHelp)}
                  </label>
                  <Input
                    id="mfa-reset-code"
                    autoComplete="one-time-code"
                    required
                    value={code}
                    onChange={(event, { value }) => setCode(value)}
                  />
                </Form.Field>
                <Button type="submit" loading={loading}>
                  {intl.formatMessage(messages.reset)}
                </Button>
              </Form>
            </>
          )}
          {status.can_turn_off && (
            <>
              <h2>{intl.formatMessage(messages.turnOffTitle)}</h2>
              <Form onSubmit={turnOff}>
                <Form.Field>
                  <label htmlFor="mfa-disable-code">
                    {intl.formatMessage(messages.turnOffHelp)}
                  </label>
                  <Input
                    id="mfa-disable-code"
                    autoComplete="one-time-code"
                    inputMode="numeric"
                    required
                    value={code}
                    onChange={(event, { value }) => setCode(value)}
                  />
                </Form.Field>
                <Button negative type="submit" loading={loading}>
                  {intl.formatMessage(messages.turnOff)}
                </Button>
              </Form>
            </>
          )}
        </>
      )}

      {status && !codes && !setup && !status.enabled && (
        <>
          <p className="lead">{intl.formatMessage(messages.isOff)}</p>
          <p>{intl.formatMessage(messages.isOffHelp)}</p>
          {status.required && (
            <p>{intl.formatMessage(messages.requiredSetUp)}</p>
          )}
          <Button primary type="button" onClick={startSetup} loading={loading}>
            {intl.formatMessage(messages.setUp)}
          </Button>
        </>
      )}

      {status && !codes && !setup && <Passkeys />}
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
