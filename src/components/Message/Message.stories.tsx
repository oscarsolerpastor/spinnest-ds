import { useState } from 'react';
import preview from '../../../.storybook/preview';
import { expect } from 'storybook/test';
import { Button } from '../Button';
import { Message } from './Message';
import './Message.stories.css';

const ERROR = 'La colección debe tener al menos un nombre y un álbum.';
const SUCCESS = 'Colección guardada.';

const meta = preview.meta({
  component: Message,
  args: { message: ERROR, variant: 'error' },
});

// Contrato · «variant="error" → role="alert"; nombre = el propio texto»
export const ErrorState = meta.story({
  name: 'Error',
  play: async ({ canvas }) => {
    const message = canvas.getByRole('alert');
    await expect(message).toHaveTextContent(ERROR);
    await expect(message.tagName).toBe('P');
  },
});

// Contrato · «variant="success" → role="status"; nombre = el propio texto»
export const Success = meta.story({
  args: { message: SUCCESS, variant: 'success' },
  play: async ({ canvas }) => {
    const message = canvas.getByRole('status');
    await expect(message).toHaveTextContent(SUCCESS);
    await expect(canvas.queryByRole('alert')).toBeNull();
  },
});

export const AllVariants = meta.story({
  name: 'Todas las variantes',
  render: () => (
    <div className="message-stories__column">
      <Message variant="error" message={ERROR} />
      <Message variant="success" message={SUCCESS} />
    </div>
  ),
});

// Contrato · «Tab: no recibe foco, no es interactivo» (ficha de Figma, tarjeta Teclado)
export const NotFocusable = meta.story({
  render: (args) => (
    <div className="message-stories__column">
      <Message {...args} />
      <Button label="Guardar colección" />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Guardar colección' })).toHaveFocus();
    await expect(canvas.getByRole('alert')).not.toHaveFocus();
  },
});

/** Así se usa: el mensaje aparece después de enviar, y el foco se queda en el botón. */
function SubmitExample({ variant }: { variant: 'error' | 'success' }) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  return (
    <div className="message-stories__column">
      <Button label="Guardar colección" onPress={() => setIsSubmitted(true)} />
      {isSubmitted ? <Message variant={variant} message={variant === 'error' ? ERROR : SUCCESS} /> : null}
    </div>
  );
}

// Contrato · «Se anuncia sin mover el foco» (APG Alert; WCAG 4.1.3)
export const AppearsAfterSubmit = meta.story({
  render: () => <SubmitExample variant="error" />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole('alert')).toBeNull();
    await userEvent.tab();
    const button = canvas.getByRole('button', { name: 'Guardar colección' });
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('alert')).toHaveTextContent(ERROR);
    await expect(button).toHaveFocus();
  },
});

// Contrato · «La confirmación se anuncia sin mover el foco» (role="status"; WCAG 4.1.3)
export const SuccessAfterSubmit = meta.story({
  render: () => <SubmitExample variant="success" />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole('button', { name: 'Guardar colección' });
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent(SUCCESS);
    await expect(button).toHaveFocus();
  },
});
