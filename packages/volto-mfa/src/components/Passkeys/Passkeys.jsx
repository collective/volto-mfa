/**
 * The logged-in user's passkeys: the list, adding one after the password,
 * and removing one.
 */
import { useCallback, useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useIntl } from 'react-intl';
import {
  Button,
  Divider,
  Form,
  Input,
  Message,
  Table,
} from 'semantic-ui-react';

import { useClient } from '@plone/volto/hooks/client/useClient';

import {
  addPasskey,
  getPasskeys,
  passkeyOptions,
  removePasskey,
} from '../../actions';
import {
  createPasskey,
  hasPasskeys,
  isCancelled,
} from '../../helpers/passkeys';
import messages from '../messages';

const Passkeys = () => {
  const intl = useIntl();
  const dispatch = useDispatch();
  const isClient = useClient();
  const [items, setItems] = useState(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    () => dispatch(getPasskeys()).then((result) => setItems(result.items)),
    [dispatch],
  );

  useEffect(() => {
    load();
  }, [load]);

  const date = (timestamp) =>
    timestamp
      ? intl.formatDate(timestamp * 1000, {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : intl.formatMessage(messages.passkeyNeverUsed);

  const add = (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    let step = 'password';
    dispatch(passkeyOptions(password))
      .then(({ options, challenge }) => {
        step = 'device';
        return createPasskey(options).then((credential) => {
          step = 'store';
          return dispatch(addPasskey(credential, challenge, name));
        });
      })
      .then(() => {
        setName('');
        setPassword('');
        setMessage({ positive: true, text: messages.passkeyIsAdded });
        return load();
      })
      .catch((error) => {
        if (step === 'password' && error?.status === 401) {
          setMessage({ negative: true, text: messages.passwordInvalid });
        } else if (error?.name === 'InvalidStateError') {
          setMessage({ negative: true, text: messages.passkeyExists });
        } else if (!isCancelled(error)) {
          setMessage({ negative: true, text: messages.failed });
        }
      })
      .finally(() => setLoading(false));
  };

  const remove = (id) => {
    setMessage(null);
    dispatch(removePasskey(id))
      .then(() => {
        setMessage({ positive: true, text: messages.passkeyIsRemoved });
        return load();
      })
      .catch(() => setMessage({ negative: true, text: messages.failed }));
  };

  return (
    <section id="mfa-passkeys">
      <Divider hidden section />
      <h2>{intl.formatMessage(messages.passkeysTitle)}</h2>
      <p>{intl.formatMessage(messages.passkeysIntro)}</p>
      {message && (
        <Message positive={message.positive} negative={message.negative}>
          {intl.formatMessage(message.text)}
        </Message>
      )}
      {items && items.length === 0 && (
        <p>{intl.formatMessage(messages.passkeysNone)}</p>
      )}
      {items && items.length > 0 && (
        <Table compact unstackable>
          <Table.Header>
            <Table.Row>
              <Table.HeaderCell>
                {intl.formatMessage(messages.passkeyName)}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {intl.formatMessage(messages.passkeyAdded)}
              </Table.HeaderCell>
              <Table.HeaderCell>
                {intl.formatMessage(messages.passkeyLastUsed)}
              </Table.HeaderCell>
              <Table.HeaderCell />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {items.map((item) => (
              <Table.Row key={item.id}>
                <Table.Cell>{item.name}</Table.Cell>
                <Table.Cell>{date(item.created)}</Table.Cell>
                <Table.Cell>{date(item.last_used)}</Table.Cell>
                <Table.Cell textAlign="right">
                  <Button
                    basic
                    negative
                    size="small"
                    type="button"
                    onClick={() => remove(item.id)}
                    aria-label={`${intl.formatMessage(messages.removePasskey)} ${item.name}`}
                  >
                    {intl.formatMessage(messages.removePasskey)}
                  </Button>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      )}
      {isClient && !hasPasskeys() && (
        <p>{intl.formatMessage(messages.passkeysUnsupported)}</p>
      )}
      {isClient && hasPasskeys() && (
        <Form onSubmit={add}>
          <Form.Field>
            <label htmlFor="mfa-passkey-name">
              {intl.formatMessage(messages.passkeyName)}
            </label>
            <Input
              id="mfa-passkey-name"
              value={name}
              maxLength={100}
              onChange={(event, { value }) => setName(value)}
            />
            <p className="help">
              {intl.formatMessage(messages.passkeyNameHelp)}
            </p>
          </Form.Field>
          <Form.Field>
            <label htmlFor="mfa-passkey-password">
              {intl.formatMessage(messages.passkeyPassword)}
            </label>
            <Input
              id="mfa-passkey-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event, { value }) => setPassword(value)}
            />
          </Form.Field>
          <Button primary type="submit" loading={loading}>
            {intl.formatMessage(messages.addPasskey)}
          </Button>
        </Form>
      )}
    </section>
  );
};

export default Passkeys;
