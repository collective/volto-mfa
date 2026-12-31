import { useState } from 'react';
import { Button, Form, Input } from 'semantic-ui-react';

/** One code input and a button, with its own value. */
const CodeForm = ({
  id,
  label,
  button,
  onSubmit,
  loading,
  negative,
  inputMode,
}) => {
  const [code, setCode] = useState('');
  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(code);
      }}
    >
      <Form.Field>
        <label htmlFor={id}>{label}</label>
        <Input
          id={id}
          autoComplete="one-time-code"
          inputMode={inputMode}
          required
          value={code}
          onChange={(event, { value }) => setCode(value)}
        />
      </Form.Field>
      <Button negative={negative} type="submit" loading={loading}>
        {button}
      </Button>
    </Form>
  );
};

export default CodeForm;
