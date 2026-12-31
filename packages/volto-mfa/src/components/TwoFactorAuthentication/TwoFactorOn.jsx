import { useIntl } from 'react-intl';

import messages from '../messages';
import CodeForm from './CodeForm';

/**
 * 2FA is on: new recovery codes, and a reset (2FA required) or turning it
 * off. Each form has its own code input.
 */
const TwoFactorOn = ({ status, loading, onNewCodes, onReset, onTurnOff }) => {
  const intl = useIntl();
  return (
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
      <CodeForm
        id="mfa-recovery-code"
        label={intl.formatMessage(messages.newRecoveryCodesHelp)}
        button={intl.formatMessage(messages.newRecoveryCodes)}
        onSubmit={onNewCodes}
        loading={loading}
      />
      {status.required && (
        <>
          <h2>{intl.formatMessage(messages.resetTitle)}</h2>
          <p>{intl.formatMessage(messages.resetIntro)}</p>
          <CodeForm
            id="mfa-reset-code"
            label={intl.formatMessage(messages.resetHelp)}
            button={intl.formatMessage(messages.reset)}
            onSubmit={onReset}
            loading={loading}
          />
        </>
      )}
      {status.can_turn_off && (
        <>
          <h2>{intl.formatMessage(messages.turnOffTitle)}</h2>
          <CodeForm
            id="mfa-disable-code"
            label={intl.formatMessage(messages.turnOffHelp)}
            button={intl.formatMessage(messages.turnOff)}
            onSubmit={onTurnOff}
            loading={loading}
            negative
            inputMode="numeric"
          />
        </>
      )}
    </>
  );
};

export default TwoFactorOn;
