import { useIntl } from 'react-intl';
import { Button } from 'semantic-ui-react';

import messages from '../messages';

/** 2FA is off: set it up. */
const TwoFactorOff = ({ required, loading, onSetUp }) => {
  const intl = useIntl();
  return (
    <>
      <p className="lead">{intl.formatMessage(messages.isOff)}</p>
      <p>{intl.formatMessage(messages.isOffHelp)}</p>
      {required && <p>{intl.formatMessage(messages.requiredSetUp)}</p>}
      <Button primary type="button" onClick={onSetUp} loading={loading}>
        {intl.formatMessage(messages.setUp)}
      </Button>
    </>
  );
};

export default TwoFactorOff;
