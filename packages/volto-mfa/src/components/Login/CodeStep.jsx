import { useState } from 'react';
import { Button, Checkbox, Form, Input, Segment } from 'semantic-ui-react';
import { useIntl } from 'react-intl';

import messages from '../messages';
import CodeError from './CodeError';

/**
 * The code from the authenticator app, or a recovery code, and "Remember
 * this device" when the site allows it.
 */
const CodeStep = ({ onSubmit, loading, error, offerRemember }) => {
  const intl = useIntl();
  const [code, setCode] = useState('');
  const [remember, setRemember] = useState(false);

  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(code, remember);
      }}
    >
      <Segment.Group raised>
        <Segment className="primary">
          {intl.formatMessage(messages.title)}
        </Segment>
        <Segment className="form">
          <p>{intl.formatMessage(messages.loginCode)}</p>
          <CodeError error={error} />
          <Form.Field>
            <label htmlFor="mfa-code">
              {intl.formatMessage(messages.code)}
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
            <p className="help">{intl.formatMessage(messages.codeHelp)}</p>
          </Form.Field>
          {offerRemember && (
            <Form.Field>
              <Checkbox
                id="mfa-remember"
                label={intl.formatMessage(messages.remember)}
                checked={remember}
                onChange={(event, { checked }) => setRemember(checked)}
              />
            </Form.Field>
          )}
        </Segment>
        <Segment className="actions" clearing>
          <Button primary floated="right" type="submit" loading={loading}>
            {intl.formatMessage(messages.verify)}
          </Button>
        </Segment>
      </Segment.Group>
    </Form>
  );
};

export default CodeStep;
