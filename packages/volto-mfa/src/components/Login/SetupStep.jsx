import { Segment } from 'semantic-ui-react';
import { useIntl } from 'react-intl';

import QRCodeSetup from '../QRCodeSetup/QRCodeSetup';
import messages from '../messages';
import CodeError from './CodeError';

const secretFromUri = (uri) => {
  try {
    return new URL(uri).searchParams.get('secret');
  } catch {
    return '';
  }
};

/** 2FA is required and not set up yet: the QR code, then a code from it. */
const SetupStep = ({ qrCode, onSubmit, loading, error }) => {
  const intl = useIntl();
  return (
    <Segment.Group raised>
      <Segment className="primary">
        {intl.formatMessage(messages.title)}
      </Segment>
      <Segment>
        <p>{intl.formatMessage(messages.loginSetUp)}</p>
        <CodeError error={error} />
        <QRCodeSetup
          qrCode={qrCode}
          secret={secretFromUri(qrCode)}
          onSubmit={onSubmit}
          loading={loading}
        />
      </Segment>
    </Segment.Group>
  );
};

export default SetupStep;
