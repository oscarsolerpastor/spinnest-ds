import preview from '../../../.storybook/preview';
import { screenReader } from '../../../.storybook/screen-reader';
import { expect, fn, screen, waitFor } from 'storybook/test';
import { TextField, type TextFieldItem } from './TextField';
import './TextField.stories.css';

const privacidad: TextFieldItem[] = [
  { id: 'publica', label: 'Pública' },
  { id: 'seguidores', label: 'Solo seguidores' },
  { id: 'privada', label: 'Privada' },
];

const meta = preview.meta({
  component: TextField,
  args: {
    label: 'Nombre',
    placeholder: 'Tu nombre',
    description: 'Así te verán otros coleccionistas.',
    autoComplete: 'name',
    onChange: fn(),
  },
});

const selectArgs = {
  variant: 'select',
  label: 'Privacidad',
  placeholder: 'Elige quién la ve',
  description: 'Quién puede ver la colección.',
  items: privacidad,
} as const;

const multilineArgs = {
  variant: 'multiline',
  label: 'Descripción',
  placeholder: 'De qué va esta colección',
  description: 'Unas líneas para otros coleccionistas.',
  autoComplete: 'off',
} as const;

const focusParams = { docs: { story: { autoplay: true } } };

// ─── variant="single-line" ────────────────────────────────────────────────

// Contrato · «Nombre accesible = etiqueta visible, asociada al campo» (1.3.1, 3.3.2, 4.1.2)
export const SingleLine = meta.story({
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Nombre' });
    await expect(input.tagName).toBe('INPUT');
    await expect(input).toHaveAttribute('placeholder', 'Tu nombre');
    // Contrato · «Propósito del campo con autocomplete» (1.3.5)
    await expect(input).toHaveAttribute('autocomplete', 'name');
    // Contrato · «La ayuda se asocia con aria-describedby»
    await expect(input).toHaveAccessibleDescription('Así te verán otros coleccionistas.');
  },
});

// Contrato · «Tab entra en el campo» y foco visible (2.4.7)
export const SingleLineFocus = meta.story({
  name: 'Single Line · Focus',
  parameters: focusParams,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const input = canvas.getByRole('textbox', { name: 'Nombre' });
    await expect(input).toHaveFocus();
    await expect(input).toHaveAttribute('data-focused');
    await expect(getComputedStyle(input).outlineStyle).toBe('solid');
  },
});

// Contrato · «Escribir cambia el valor y llama a onChange»
export const SingleLineFilled = meta.story({
  name: 'Single Line · Filled',
  args: { defaultValue: 'Kurt' },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Nombre' });
    await expect(input).toHaveValue('Kurt');
    await userEvent.type(input, ' C.');
    await expect(input).toHaveValue('Kurt C.');
    await expect(args.onChange).toHaveBeenLastCalledWith('Kurt C.');
  },
});

// Contrato · «Error con aria-invalid y mensaje en texto asociado» (3.3.1)
export const SingleLineInvalid = meta.story({
  name: 'Single Line · Invalid',
  args: { isInvalid: true, description: 'Escribe tu nombre para guardar el perfil.' },
  play: async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Nombre' });
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await expect(input).toHaveAccessibleDescription('Escribe tu nombre para guardar el perfil.');
    await expect(canvas.getByText('Escribe tu nombre para guardar el perfil.')).toBeVisible();
  },
});

// ─── variant="multiline" ──────────────────────────────────────────────────

export const Multiline = meta.story({
  args: multilineArgs,
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole('textbox', { name: 'Descripción' });
    await expect(textarea.tagName).toBe('TEXTAREA');
    await expect(textarea).toHaveAccessibleDescription('Unas líneas para otros coleccionistas.');
  },
});

export const MultilineFocus = meta.story({
  name: 'Multiline · Focus',
  args: multilineArgs,
  parameters: focusParams,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const textarea = canvas.getByRole('textbox', { name: 'Descripción' });
    await expect(textarea).toHaveFocus();
    await expect(getComputedStyle(textarea).outlineStyle).toBe('solid');
  },
});

// Contrato · «Intro escribe un salto de línea en el campo multilínea»
export const MultilineFilled = meta.story({
  name: 'Multiline · Filled',
  args: { ...multilineArgs, defaultValue: 'Discos de Seattle entre 1989 y 1996.' },
  play: async ({ canvas, userEvent }) => {
    const textarea = canvas.getByRole('textbox', { name: 'Descripción' });
    await userEvent.click(textarea);
    await userEvent.keyboard('{End}{Enter}Vinilo y CD.');
    await expect(textarea).toHaveValue('Discos de Seattle entre 1989 y 1996.\nVinilo y CD.');
  },
});

export const MultilineInvalid = meta.story({
  name: 'Multiline · Invalid',
  args: { ...multilineArgs, isInvalid: true, description: 'Escribe al menos una frase.' },
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole('textbox', { name: 'Descripción' });
    await expect(textarea).toHaveAttribute('aria-invalid', 'true');
    await expect(textarea).toHaveAccessibleDescription('Escribe al menos una frase.');
  },
});

// ─── variant="select" ─────────────────────────────────────────────────────

// Contrato · «El campo del selector es un botón con la lista contraída; nombre = etiqueta»
export const Select = meta.story({
  args: selectArgs,
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: /Privacidad/ });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveTextContent('Elige quién la ve');
    await expect(button).toHaveAccessibleDescription('Quién puede ver la colección.');
  },
});

export const SelectFocus = meta.story({
  name: 'Select · Focus',
  args: selectArgs,
  parameters: focusParams,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole('button', { name: /Privacidad/ });
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineStyle).toBe('solid');
  },
});

export const SelectFilled = meta.story({
  name: 'Select · Filled',
  args: { ...selectArgs, defaultValue: 'seguidores' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('button', { name: /Privacidad/ })).toHaveTextContent('Solo seguidores');
  },
});

export const SelectInvalid = meta.story({
  name: 'Select · Invalid',
  args: { ...selectArgs, isInvalid: true, description: 'Elige quién puede ver la colección.' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: /Privacidad/ });
    await expect(button).toHaveAccessibleDescription('Elige quién puede ver la colección.');
    await expect(canvas.getByText('Elige quién puede ver la colección.')).toBeVisible();
  },
});

// ─── Teclado del selector (APG Combobox select-only) ──────────────────────

// Contrato · «Intro abre la lista y lleva el foco a una opción; Intro elige y cierra»
export const SelectKeyboardEnter = meta.story({
  args: selectArgs,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole('button', { name: /Privacidad/ });
    await expect(button).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    const listbox = await screen.findByRole('listbox');
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Pública' })).toHaveFocus());
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await waitFor(() => expect(listbox).not.toBeInTheDocument());
    await expect(args.onChange).toHaveBeenCalledWith('seguidores');
    await expect(button).toHaveTextContent('Solo seguidores');
    // Contrato · «Al elegir, el foco vuelve al campo»
    await waitFor(() => expect(button).toHaveFocus());
  },
});

// Contrato · «Espacio abre la lista»
export const SelectKeyboardSpace = meta.story({
  args: selectArgs,
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard(' ');
    await expect(await screen.findByRole('listbox')).toBeVisible();
    await expect(canvas.getByRole('button', { name: /Privacidad/ })).toHaveAttribute('aria-expanded', 'true');
  },
});

// Contrato · «↓ abre la lista; ↑ ↓ mueven el foco entre opciones» (tarjeta Teclado de Figma)
export const SelectKeyboardArrows = meta.story({
  args: { ...selectArgs, defaultValue: 'publica' },
  play: async ({ userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    await screen.findByRole('listbox');
    // Al abrir, el foco va a la opción elegida, que lleva aria-selected.
    const publica = screen.getByRole('option', { name: 'Pública' });
    await waitFor(() => expect(publica).toHaveFocus());
    await expect(publica).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowDown}');
    await expect(screen.getByRole('option', { name: 'Solo seguidores' })).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(publica).toHaveFocus();
  },
});

// Contrato · «Inicio y Fin van a la primera y a la última opción» (opcional en la APG)
export const SelectKeyboardHomeEnd = meta.story({
  args: selectArgs,
  play: async ({ userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await userEvent.keyboard('{End}');
    await expect(screen.getByRole('option', { name: 'Privada' })).toHaveFocus();
    await userEvent.keyboard('{Home}');
    await expect(screen.getByRole('option', { name: 'Pública' })).toHaveFocus();
  },
});

// Contrato · «Escape cierra la lista sin cambiar el valor y devuelve el foco al campo»
export const SelectKeyboardEscape = meta.story({
  args: { ...selectArgs, defaultValue: 'publica' },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.tab();
    const button = canvas.getByRole('button', { name: /Privacidad/ });
    await userEvent.keyboard('{Enter}');
    const listbox = await screen.findByRole('listbox');
    await userEvent.keyboard('{ArrowDown}{Escape}');
    await waitFor(() => expect(listbox).not.toBeInTheDocument());
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(button).toHaveTextContent('Pública');
    await expect(args.onChange).not.toHaveBeenCalled();
    await waitFor(() => expect(button).toHaveFocus());
  },
});

// Contrato · «Teclear una letra salta a la opción que empieza por ella» (opcional en la APG)
export const SelectKeyboardTypeahead = meta.story({
  args: selectArgs,
  play: async ({ userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await userEvent.keyboard('s');
    await expect(screen.getByRole('option', { name: 'Solo seguidores' })).toHaveFocus();
  },
});

// ─── Estados que son props y orden del foco ───────────────────────────────

export const Disabled = meta.story({
  args: { isDisabled: true, defaultValue: 'Kurt' },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Nombre' });
    await expect(input).toBeDisabled();
    // Contrato · «Un campo desactivado no recibe el foco con Tab»
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
  },
});

// Contrato · «Obligatorio: aria-required en el campo»
export const Required = meta.story({
  args: { isRequired: true, validationBehavior: 'aria' },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Nombre' })).toHaveAttribute('aria-required', 'true');
  },
});

// Contrato · «Tab sale de cada campo, en el orden del formulario» (2.1.2, 2.4.3)
export const KeyboardTabOut = meta.story({
  render: () => (
    <form className="text-field-stories__form">
      <TextField label="Nombre" placeholder="Tu nombre" autoComplete="name" />
      <TextField {...multilineArgs} />
      <TextField {...selectArgs} />
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('textbox', { name: 'Nombre' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('textbox', { name: 'Descripción' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: /Privacidad/ })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: /Privacidad/ })).not.toHaveFocus();
  },
});

// Las tres variantes en reposo, como la primera columna de la matriz de Figma.
export const AllVariants = meta.story({
  render: () => (
    <div className="text-field-stories__form">
      <TextField label="Nombre" placeholder="Tu nombre" description="Así te verán otros coleccionistas." autoComplete="name" />
      <TextField {...multilineArgs} />
      <TextField {...selectArgs} />
    </div>
  ),
});

// Lector de pantalla · «Al entrar se anuncian etiqueta, descripción y placeholder»
export const ScreenReaderFocus = meta.story({
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe(
      'textbox, Nombre, Así te verán otros coleccionistas., placeholder Tu nombre',
    );
  },
});

// Lector de pantalla · «Con error se anuncia "invalid" y el mensaje de error como descripción» (WCAG 3.3.1)
export const ScreenReaderInvalid = meta.story({
  args: SingleLineInvalid.input.args,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe(
      'textbox, Nombre, Escribe tu nombre para guardar el perfil., invalid, placeholder Tu nombre',
    );
  },
});

// Lector de pantalla · «Obligatorio se anuncia como "required"»
export const ScreenReaderRequired = meta.story({
  args: Required.input.args,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe(
      'textbox, Nombre, Así te verán otros coleccionistas., placeholder Tu nombre, required',
    );
  },
});

// Lector de pantalla · «El select se anuncia como botón con listbox; al elegir, el valor nuevo forma parte del nombre»
export const ScreenReaderSelect = meta.story({
  args: selectArgs,
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe(
      'button, Elige quién la ve Privacidad, Quién puede ver la colección., not expanded, has popup listbox',
    );
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    // El foco vuelve al botón desde la lista, que se abre fuera del lienzo.
    await expect(await screenReader.reportFocus()).toBe(
      'button, Solo seguidores Privacidad, Quién puede ver la colección., not expanded, has popup listbox',
    );
  },
});
