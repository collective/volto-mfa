import { useState } from 'react';
import { useIntl } from 'react-intl';
import { Button, Form, Grid, Input } from 'semantic-ui-react';
import { QRCodeSVG } from 'qrcode.react';
import messages from '../messages';

/**
 * The QR code and key of a new secret, with a code input to confirm it.
 */
const QRCodeSetup = ({ qrCode, secret, onSubmit, onCancel, loading }) => {
  const intl = useIntl();
  const [code, setCode] = useState('');

  return (
    <Form
      className="mfa-qrcode-setup"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(code);
      }}
    >
      <Grid stackable>
        <Grid.Column width={5}>
          <QRCodeSVG
            value={qrCode}
            size={200}
            title={intl.formatMessage(messages.qrCode)}
          />
        </Grid.Column>
        <Grid.Column width={7}>
          <ol>
            <li>{intl.formatMessage(messages.scan)}</li>
            <li>{intl.formatMessage(messages.enterCode)}</li>
          </ol>
          <details>
            <summary>{intl.formatMessage(messages.cantScan)}</summary>
            <p>{intl.formatMessage(messages.enterKey)}</p>
            <code>{secret}</code>
          </details>
          <Form.Field>
            <label htmlFor="mfa-setup-code">
              {intl.formatMessage(messages.code)}
            </label>
            <Input
              id="mfa-setup-code"
              autoComplete="one-time-code"
              inputMode="numeric"
              // eslint-disable-next-line jsx-a11y/no-autofocus
              autoFocus
              required
              value={code}
              onChange={(event, { value }) => setCode(value)}
            />
          </Form.Field>
          <Button primary type="submit" loading={loading}>
            {intl.formatMessage(messages.verify)}
          </Button>
          {onCancel && (
            <Button type="button" onClick={onCancel}>
              {intl.formatMessage(messages.cancel)}
            </Button>
          )}
        </Grid.Column>
      </Grid>
    </Form>
  );
};

export default QRCodeSetup;
