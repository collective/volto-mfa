import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Form, Input, Segment } from 'semantic-ui-react';
import { defineMessages, useIntl } from 'react-intl';

import config from '@plone/volto/registry';
import Icon from '@plone/volto/components/theme/Icon/Icon';
import fingerprintSVG from '@plone/volto/icons/finger-print.svg';

import mfaMessages from '../messages';
import './PasswordStep.css';

const messages = defineMessages({
  login: { id: 'Log in', defaultMessage: 'Log in' },
  Login: { id: 'Login', defaultMessage: 'Login' },
  loginName: { id: 'Login Name', defaultMessage: 'Login Name' },
  password: { id: 'Password', defaultMessage: 'Password' },
  register: { id: 'Register', defaultMessage: 'Register' },
  forgotPassword: {
    id: 'box_forgot_password_option',
    defaultMessage: 'Forgot your password?',
  },
});

/**
 * Login name and password, as in Volto's login form, and a Passkey button
 * when the browser has passkeys.
 */
const PasswordStep = ({
  onSubmit,
  onPasskey,
  loading,
  passkeyLoading,
  disabled,
  showPasskey,
}) => {
  const intl = useIntl();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');

  return (
    <Form
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(login, password);
      }}
    >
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
              value={login}
              onChange={(event, { value }) => setLogin(value)}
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
              value={password}
              onChange={(event, { value }) => setPassword(value)}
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
        <Segment className="actions mfa-login-actions">
          <Button
            primary
            type="submit"
            id="login-form-submit"
            loading={loading}
            disabled={disabled}
          >
            {intl.formatMessage(messages.login)}
          </Button>
          {showPasskey && (
            <Button
              secondary
              type="button"
              id="login-form-passkey"
              aria-label={intl.formatMessage(mfaMessages.loginPasskey)}
              loading={passkeyLoading}
              onClick={onPasskey}
            >
              <Icon name={fingerprintSVG} size="1.25em" ariaHidden />
              {intl.formatMessage(mfaMessages.passkey)}
            </Button>
          )}
        </Segment>
      </Segment.Group>
    </Form>
  );
};

export default PasswordStep;
