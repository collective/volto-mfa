import { fireEvent, render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import RecoveryCodes from './RecoveryCodes';

const codes = ['abcde-fghjk', 'mnpqr-stuvw'];

const renderCodes = (onContinue = vi.fn()) =>
  render(
    <IntlProvider locale="en">
      <RecoveryCodes codes={codes} onContinue={onContinue} />
    </IntlProvider>,
  );

describe('RecoveryCodes', () => {
  it('shows the codes', () => {
    renderCodes();
    expect(screen.getByText(/abcde-fghjk/)).toBeInTheDocument();
    expect(screen.getByText(/mnpqr-stuvw/)).toBeInTheDocument();
  });

  it('continues only after the codes are stored', () => {
    const onContinue = vi.fn();
    renderCodes(onContinue);
    const button = screen.getByRole('button', { name: 'Continue' });
    expect(button).toBeDisabled();
    fireEvent.click(screen.getByLabelText('I have stored my recovery codes'));
    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('copies the codes', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.assign(navigator, { clipboard: { writeText } });
    renderCodes();
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    expect(writeText).toHaveBeenCalledWith('abcde-fghjk\nmnpqr-stuvw\n');
    expect(
      await screen.findByRole('button', { name: 'Copied' }),
    ).toBeInTheDocument();
  });
});
