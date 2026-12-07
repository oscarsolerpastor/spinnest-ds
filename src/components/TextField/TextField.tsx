import type { Key } from 'react-aria-components';
import {
  Button as AriaButton,
  FieldError,
  Input,
  Label,
  ListBox,
  ListBoxItem,
  Popover,
  Select as AriaSelect,
  SelectValue,
  Text,
  TextArea,
  TextField as AriaTextField,
  type SelectProps as AriaSelectProps,
  type TextFieldProps as AriaTextFieldProps,
} from 'react-aria-components';
import { Icon } from '../Icon';
import './TextField.css';

/** Una opción del selector (`variant="select"`). */
export interface TextFieldItem {
  /** Valor de la opción: es lo que reciben `value` y `onChange`. */
  id: string;
  /** Texto visible de la opción. */
  label: string;
}

interface TextFieldBaseProps {
  /** Texto visible encima del campo: dice qué se escribe, no cómo. Es su nombre accesible. Figma: label */
  label: string;
  /**
   * Texto de ayuda bajo el campo. Con `isInvalid`, se pinta en `color/error` y dice cómo arreglar el error.
   * Figma: description
   */
  description?: string;
  /** Texto de ejemplo dentro del campo vacío. Nunca sustituye a `label`. */
  placeholder?: string;
}

type OmittedTextFieldProps = 'children' | 'className' | 'style' | 'render';

export interface TextFieldInputProps
  extends TextFieldBaseProps,
    Omit<AriaTextFieldProps, OmittedTextFieldProps> {
  /** Una línea (nombre, email) o varias (descripción). Figma: variant */
  variant?: 'single-line' | 'multiline';
  /** Texto escrito (controlado). Figma: value */
  value?: string;
}

export interface TextFieldSelectProps
  extends TextFieldBaseProps,
    Omit<
      AriaSelectProps<TextFieldItem>,
      OmittedTextFieldProps | 'items' | 'selectionMode' | 'value' | 'defaultValue' | 'onChange' | 'placeholder'
    > {
  /** Una opción de una lista (privacidad, género). Figma: variant */
  variant: 'select';
  /** Opciones de la lista. */
  items: TextFieldItem[];
  /** `id` de la opción elegida (controlado). Figma: value */
  value?: string | null;
  /** `id` de la opción elegida al empezar (no controlado). */
  defaultValue?: string | null;
  /** Se llama con el `id` de la nueva opción. */
  onChange?: (value: string | null) => void;
}

export type TextFieldProps = TextFieldInputProps | TextFieldSelectProps;

/** Etiqueta, texto de ayuda y error: iguales en las tres variantes. */
function HelpText({ description, isInvalid }: { description?: string; isInvalid: boolean }) {
  return (
    <>
      {/* Con error, la ayuda no se pinta (ni se anuncia): su sitio lo ocupa el mensaje de error. */}
      {description && !isInvalid ? (
        <Text slot="description" className="text-field__description">
          {description}
        </Text>
      ) : null}
      {/* Solo se pinta con isInvalid (o un error de validación); ocupa el sitio de la ayuda. */}
      <FieldError className="text-field__description text-field__error">{description}</FieldError>
    </>
  );
}

/**
 * Recoge texto del usuario: una línea (nombre, email), varias líneas (descripción) o una opción
 * de una lista (privacidad, género). Siempre con etiqueta visible.
 */
export function TextField(props: TextFieldProps) {
  if (props.variant === 'select') {
    const { label, description, placeholder, items, onChange, variant, ...rest } = props;
    return (
      <AriaSelect<TextFieldItem>
        {...rest}
        placeholder={placeholder}
        onChange={onChange ? (key: Key | null) => onChange(key === null ? null : String(key)) : undefined}
        className="text-field"
        data-variant={variant}
      >
        {({ isInvalid }) => (
          <>
            <Label className="text-field__label">{label}</Label>
            <AriaButton className="text-field__field">
              <SelectValue className="text-field__value" />
              <Icon.ArrowDown />
            </AriaButton>
            <HelpText description={description} isInvalid={isInvalid} />
            <Popover className="text-field__popover">
              <ListBox items={items} className="text-field__list">
                {(item) => (
                  <ListBoxItem id={item.id} className="text-field__option">
                    {item.label}
                  </ListBoxItem>
                )}
              </ListBox>
            </Popover>
          </>
        )}
      </AriaSelect>
    );
  }

  const { label, description, placeholder, variant = 'single-line', ...rest } = props;
  return (
    <AriaTextField {...rest} className="text-field" data-variant={variant}>
      {({ isInvalid }) => (
        <>
          <Label className="text-field__label">{label}</Label>
          {variant === 'multiline' ? (
            <TextArea className="text-field__field" placeholder={placeholder} />
          ) : (
            <Input className="text-field__field" placeholder={placeholder} />
          )}
          <HelpText description={description} isInvalid={isInvalid} />
        </>
      )}
    </AriaTextField>
  );
}
