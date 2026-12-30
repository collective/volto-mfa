import { useState } from 'react';
import { useIntl } from 'react-intl';
import { Button, Checkbox, Segment } from 'semantic-ui-react';
import messages from '../messages';

/**
 * A new set of recovery codes, shown once, with "Download" and "Copy".
 * "Continue" only works once "I have stored my recovery codes" is ticked.
 */
const RecoveryCodes = ({ codes, onContinue }) => {
  const intl = useIntl();
  const [stored, setStored] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = `${codes.join('\n')}\n`;

  const download = () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    link.download = 'recovery-codes.txt';
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  };

  const copy = () =>
    navigator.clipboard.writeText(text).then(() => setCopied(true));

  return (
    <div className="mfa-recovery-codes">
      <h2>{intl.formatMessage(messages.recoveryCodes)}</h2>
      <p>{intl.formatMessage(messages.recoveryCodesHelp)}</p>
      <p>{intl.formatMessage(messages.recoveryCodesStore)}</p>
      <Segment as="pre">{codes.join('\n')}</Segment>
      <p>
        <Button type="button" onClick={download}>
          {intl.formatMessage(messages.download)}
        </Button>
        <Button type="button" onClick={copy}>
          {intl.formatMessage(copied ? messages.copied : messages.copy)}
        </Button>
      </p>
      <p>
        <Checkbox
          id="mfa-codes-stored"
          label={intl.formatMessage(messages.stored)}
          checked={stored}
          onChange={(event, { checked }) => setStored(checked)}
        />
      </p>
      <Button primary type="button" disabled={!stored} onClick={onContinue}>
        {intl.formatMessage(messages.continue)}
      </Button>
    </div>
  );
};

export default RecoveryCodes;
