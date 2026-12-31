import { Message } from 'semantic-ui-react';
import { useIntl } from 'react-intl';

/** Why the code was refused: a message descriptor, or nothing. */
const CodeError = ({ error }) => {
  const intl = useIntl();
  return error ? <Message negative>{intl.formatMessage(error)}</Message> : null;
};

export default CodeError;
