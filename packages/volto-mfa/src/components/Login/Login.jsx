/**
 * Login with two-factor authentication: Volto's login form, followed by the
 * code step, or the QR code when 2FA still has to be set up, and then the
 * recovery codes.
 */
import { useEffect, useState } from 'react';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { Link, useHistory, useLocation } from 'react-router-dom';
import {
  Button,
  Checkbox,
  Container,
  Form,
  Input,
  Message,
  Segment,
} from 'semantic-ui-react';
import { defineMessages, useIntl } from 'react-intl';
import qs from 'query-string';
import { toast } from 'react-toastify';

import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import { usePrevious } from '@plone/volto/helpers/Utils/usePrevious';
import { useClient } from '@plone/volto/hooks/client/useClient';
import config from '@plone/volto/registry';
import Toast from '@plone/volto/components/manage/Toast/Toast';
import { LOGIN } from '@plone/volto/constants/ActionTypes';
import { logout } from '@plone/volto/actions/userSession/userSession';
import { purgeMessages } from '@plone/volto/actions/messages/messages';

import {
  loginWithCode,
  loginWithPasskey,
  loginWithPassword,
  passkeyLoginOptions,
} from '../../actions';
import { getPasskey, hasPasskeys, isCancelled } from '../../helpers/passkeys';
import QRCodeSetup from '../QRCodeSetup/QRCodeSetup';
import RecoveryCodes from '../RecoveryCodes/RecoveryCodes';
import mfaMessages, { codeErrorMessage } from '../messages';

const messages = defineMessages({
  login: { id: 'Log in', defaultMessage: 'Log in' },
  Login: { id: 'Login', defaultMessage: 'Login' },
  loginName: { id: 'Login Name', defaultMessage: 'Login Name' },
  password: { id: 'Password', defaultMessage: 'Password' },
  loginFailed: { id: 'Login Failed', defaultMessage: 'Login Failed' },
  loginFailedContent: {
    id: 'Both email address and password are case sensitive, check that caps lock is not enabled.',
    defaultMessage:
      'Both email address and password are case sensitive, check that caps lock is not enabled.',
  },
  register: { id: 'Register', defaultMessage: 'Register' },
  forgotPassword: {
    id: 'box_forgot_password_option',
    defaultMessage: 'Forgot your password?',
  },
});

const secretFromUri = (uri) => {
  try {
    return new URL(uri).searchParams.get('secret');
  } catch {
    return '';
  }
};

const Login = (props) => {
  const intl = useIntl();
  const history = useHistory();
  const location = useLocation();
  const dispatch = useDispatch();
  const isClient = useClient();
  const token = useSelector((state) => state.userSession.token, shallowEqual);
  const previousToken = usePrevious(token);
  const returnUrl =
    qs.parse(props.location?.search ?? location.search).return_url ||
    location.pathname.replace(/\/[^/]*\/?$/, '') ||
    '/';

  // password, code, setup or codes
  const [step, setStep] = useState('password');
  const [challenge, setChallenge] = useState(null);
  const [code, setCode] = useState('');
  const [remember, setRemember] = useState(false);
  // The message for a refused code, or null.
  const [codeError, setCodeError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [passkeyLoading, setPasskeyLoading] = useState(false);
  const [recovery, setRecovery] = useState(null);

  useEffect(() => {
    if (location?.state?.isLogout) {
      // See Volto's Login component.
      dispatch(logout());
      dispatch(purgeMessages());
      history.push(`${location.pathname}${location.search}`);
    } else if (token && token !== previousToken) {
      history.push(returnUrl || '/');
      toast.dismiss('loginFailed');
    }
  }, [
    dispatch,
    history,
    location.pathname,
    location.search,
    location?.state?.isLogout,
    previousToken,
    returnUrl,
    token,
  ]);

  useEffect(() => () => toast.dismiss('loginFailed'), []);

  const finish = (newToken) =>
    dispatch({ type: `${LOGIN}_SUCCESS`, result: { token: newToken } });

  const onPassword = (event) => {
    event.preventDefault();
    setLoading(true);
    dispatch(
      loginWithPassword(
        document.getElementsByName('login')[0].value,
        document.getElementsByName('password')[0].value,
      ),
    )
      .then((result) => {
        setLoading(false);
        toast.dismiss('loginFailed');
        if (result?.token) {
          finish(result.token);
          return;
        }
        setChallenge(result);
        setStep(result?.action === 'add' ? 'setup' : 'code');
      })
      .catch(() => {
        setLoading(false);
        toast.error(
          <Toast
            error
            title={intl.formatMessage(messages.loginFailed)}
            content={intl.formatMessage(messages.loginFailedContent)}
          />,
          { autoClose: false, toastId: 'loginFailed' },
        );
      });
  };

  // No login name needed: the browser offers the passkeys it has for this
  // site, and a passkey replaces both password and code.
  const onPasskey = () => {
    setPasskeyLoading(true);
    toast.dismiss('loginFailed');
    dispatch(passkeyLoginOptions())
      .then(({ options, challenge }) =>
        getPasskey(options).then((credential) =>
          dispatch(loginWithPasskey(credential, challenge)),
        ),
      )
      .then((result) => {
        setPasskeyLoading(false);
        finish(result.token);
      })
      .catch((error) => {
        setPasskeyLoading(false);
        if (isCancelled(error)) return;
        toast.error(
          <Toast
            error
            title={intl.formatMessage(messages.loginFailed)}
            content={intl.formatMessage(mfaMessages.loginPasskeyFailed)}
          />,
          { autoClose: false, toastId: 'loginFailed' },
        );
      });
  };

  const onCode = (value) => {
    setLoading(true);
    setCodeError(null);
    dispatch(
      loginWithCode(challenge.login, value, {
        remember,
        signature: challenge.signature,
      }),
    )
      .then((result) => {
        setLoading(false);
        if (result?.recovery_codes) {
          // 2FA was just set up: show the codes before logging in.
          setRecovery(result);
          setStep('codes');
        } else if (result?.token) {
          finish(result.token);
        } else {
          setCodeError(mfaMessages.codeInvalid);
        }
      })
      .catch((error) => {
        setLoading(false);
        setCodeError(codeErrorMessage(error));
      });
  };

  const codeErrorBox = codeError && (
    <Message negative>{intl.formatMessage(codeError)}</Message>
  );

  return (
    <div id="page-login">
      <Helmet title={intl.formatMessage(messages.Login)} />
      <Container text>
        {step === 'password' && (
          <Form method="post" onSubmit={onPassword}>
            <Segment.Group raised>
              <Segment className="primary">
                {intl.formatMessage(messages.Login)}
              </Segment>
              <Segment className="form">
                <Form.Field>
                  <label htmlFor="login">
                    {intl.formatMessage(messages.loginName)}
                  </label>
                  <Input
                    id="login"
                    name="login"
                    autoComplete="username"
                    // eslint-disable-next-line jsx-a11y/no-autofocus
                    autoFocus
                  />
                </Form.Field>
                <Form.Field>
                  <label htmlFor="password">
                    {intl.formatMessage(messages.password)}
                  </label>
                  <Input
                    type="password"
                    id="password"
                    name="password"
                    autoComplete="current-password"
                  />
                </Form.Field>
                {config.settings.showSelfRegistration && (
                  <p className="help">
                    <Link to="/register">
                      {intl.formatMessage(messages.register)}
                    </Link>
                  </p>
                )}
                <p className="help">
                  <Link to="/passwordreset">
                    {intl.formatMessage(messages.forgotPassword)}
                  </Link>
                </p>
              </Segment>
              <Segment className="actions" clearing>
                <Button
                  primary
                  floated="right"
                  type="submit"
                  id="login-form-submit"
                  loading={loading}
                  disabled={!isClient}
                >
                  {intl.formatMessage(messages.login)}
                </Button>
                {isClient && hasPasskeys() && (
                  <Button
                    basic
                    primary
                    floated="left"
                    type="button"
                    id="login-form-passkey"
                    loading={passkeyLoading}
                    onClick={onPasskey}
                  >
                    {intl.formatMessage(mfaMessages.loginPasskey)}
                  </Button>
                )}
              </Segment>
            </Segment.Group>
          </Form>
        )}

        {step === 'code' && (
          <Form
            onSubmit={(event) => {
              event.preventDefault();
              onCode(code);
            }}
          >
            <Segment.Group raised>
              <Segment className="primary">
                {intl.formatMessage(mfaMessages.title)}
              </Segment>
              <Segment className="form">
                <p>{intl.formatMessage(mfaMessages.loginCode)}</p>
                {codeErrorBox}
                <Form.Field>
                  <label htmlFor="mfa-code">
                    {intl.formatMessage(mfaMessages.code)}
                  </label>
                  <Input
                    id="mfa-code"
                    autoComplete="one-time-code"
                    // eslint-disable-next-line jsx-a11y/no-autofocus
                    autoFocus
                    required
                    value={code}
                    onChange={(event, { value }) => setCode(value)}
                  />
                  <p className="help">
                    {intl.formatMessage(mfaMessages.codeHelp)}
                  </p>
                </Form.Field>
                {challenge?.remember_device && (
                  <Form.Field>
                    <Checkbox
                      id="mfa-remember"
                      label={intl.formatMessage(mfaMessages.remember)}
                      checked={remember}
                      onChange={(event, { checked }) => setRemember(checked)}
                    />
                  </Form.Field>
                )}
              </Segment>
              <Segment className="actions" clearing>
                <Button primary floated="right" type="submit" loading={loading}>
                  {intl.formatMessage(mfaMessages.verify)}
                </Button>
              </Segment>
            </Segment.Group>
          </Form>
        )}

        {step === 'setup' && (
          <Segment.Group raised>
            <Segment className="primary">
              {intl.formatMessage(mfaMessages.title)}
            </Segment>
            <Segment>
              <p>{intl.formatMessage(mfaMessages.loginSetUp)}</p>
              {codeErrorBox}
              <QRCodeSetup
                qrCode={challenge.qr_code}
                secret={secretFromUri(challenge.qr_code)}
                onSubmit={onCode}
                loading={loading}
              />
            </Segment>
          </Segment.Group>
        )}

        {step === 'codes' && (
          <Segment.Group raised>
            <Segment className="primary">
              {intl.formatMessage(mfaMessages.title)}
            </Segment>
            <Segment>
              <RecoveryCodes
                codes={recovery.recovery_codes}
                onContinue={() => finish(recovery.token)}
              />
            </Segment>
          </Segment.Group>
        )}
      </Container>
    </div>
  );
};

export default Login;
