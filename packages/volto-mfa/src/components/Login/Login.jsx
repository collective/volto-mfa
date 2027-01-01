/**
 * Login with two-factor authentication: Volto's login form, followed by the
 * code step, or the QR code when 2FA still has to be set up, and then the
 * recovery codes.
 */
import { useEffect, useReducer } from 'react';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { useHistory, useLocation } from 'react-router-dom';
import { Container, Segment } from 'semantic-ui-react';
import { defineMessages, useIntl } from 'react-intl';
import qs from 'query-string';
import { toast } from 'react-toastify';

import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import { usePrevious } from '@plone/volto/helpers/Utils/usePrevious';
import { useClient } from '@plone/volto/hooks/client/useClient';
import Toast from '@plone/volto/components/manage/Toast/Toast';
import { logout } from '@plone/volto/actions/userSession/userSession';
import { purgeMessages } from '@plone/volto/actions/messages/messages';

import {
  loginSucceeded,
  loginWithCode,
  loginWithPasskey,
  loginWithPassword,
  passkeyLoginOptions,
} from '../../actions';
import { isChallenge } from '../../helpers/contract';
import { getPasskey, hasPasskeys, isCancelled } from '../../helpers/passkeys';
import RecoveryCodes from '../RecoveryCodes/RecoveryCodes';
import mfaMessages, { codeErrorMessage } from '../messages';
import CodeStep from './CodeStep';
import PasswordStep from './PasswordStep';
import SetupStep from './SetupStep';
import { initialState, loginReducer } from './reducer';
import './Login.css';

const messages = defineMessages({
  Login: { id: 'Login', defaultMessage: 'Login' },
  loginFailed: { id: 'Login Failed', defaultMessage: 'Login Failed' },
  loginFailedContent: {
    id: 'Both email address and password are case sensitive, check that caps lock is not enabled.',
    defaultMessage:
      'Both email address and password are case sensitive, check that caps lock is not enabled.',
  },
});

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
  const [state, update] = useReducer(loginReducer, initialState);
  const { step, challenge, recovery, error, pending } = state;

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

  const loginFailed = (content) =>
    toast.error(
      <Toast
        error
        title={intl.formatMessage(messages.loginFailed)}
        content={intl.formatMessage(content)}
      />,
      { autoClose: false, toastId: 'loginFailed' },
    );

  const onPassword = (login, password) => {
    update({ type: 'request', pending: 'password' });
    dispatch(loginWithPassword(login, password))
      .then((result) => {
        toast.dismiss('loginFailed');
        if (result?.token) {
          update({ type: 'done' });
          dispatch(loginSucceeded(result.token));
        } else if (isChallenge(result)) {
          update({ type: 'challenge', challenge: result });
        } else {
          throw new Error('No token and no challenge');
        }
      })
      .catch(() => {
        update({ type: 'failed' });
        loginFailed(messages.loginFailedContent);
      });
  };

  // No login name needed: the browser offers the passkeys it has for this
  // site, and a passkey replaces both password and code.
  const onPasskey = () => {
    update({ type: 'request', pending: 'passkey' });
    toast.dismiss('loginFailed');
    dispatch(passkeyLoginOptions())
      .then(({ options, challenge }) =>
        getPasskey(options).then((credential) =>
          dispatch(loginWithPasskey(credential, challenge)),
        ),
      )
      .then((result) => {
        update({ type: 'done' });
        dispatch(loginSucceeded(result.token));
      })
      .catch((error) => {
        update({ type: 'failed' });
        if (isCancelled(error)) return;
        loginFailed(mfaMessages.loginPasskeyFailed);
      });
  };

  const onCode = (code, remember = false) => {
    update({ type: 'request', pending: 'code' });
    dispatch(
      loginWithCode(challenge.login, code, {
        remember,
        signature: challenge.signature,
      }),
    )
      .then((result) => {
        if (result?.recovery_codes) {
          // 2FA was just set up: show the codes before logging in.
          update({ type: 'recovery', result });
        } else if (result?.token) {
          update({ type: 'done' });
          dispatch(loginSucceeded(result.token));
        } else {
          update({ type: 'failed', error: mfaMessages.codeInvalid });
        }
      })
      .catch((error) =>
        update({ type: 'failed', error: codeErrorMessage(error) }),
      );
  };

  return (
    <div id="page-login">
      <Helmet title={intl.formatMessage(messages.Login)} />
      <Container text>
        {step === 'password' && (
          <PasswordStep
            onSubmit={onPassword}
            onPasskey={onPasskey}
            loading={pending === 'password'}
            passkeyLoading={pending === 'passkey'}
            disabled={!isClient}
            showPasskey={isClient && hasPasskeys()}
          />
        )}
        {step === 'code' && (
          <CodeStep
            onSubmit={onCode}
            loading={pending === 'code'}
            error={error}
            offerRemember={challenge.remember_device}
          />
        )}
        {step === 'setup' && (
          <SetupStep
            qrCode={challenge.qr_code}
            onSubmit={onCode}
            loading={pending === 'code'}
            error={error}
          />
        )}
        {step === 'codes' && (
          <Segment.Group raised>
            <Segment className="primary">
              {intl.formatMessage(mfaMessages.title)}
            </Segment>
            <Segment>
              <RecoveryCodes
                codes={recovery.recovery_codes}
                onContinue={() => dispatch(loginSucceeded(recovery.token))}
              />
            </Segment>
          </Segment.Group>
        )}
      </Container>
    </div>
  );
};

export default Login;
