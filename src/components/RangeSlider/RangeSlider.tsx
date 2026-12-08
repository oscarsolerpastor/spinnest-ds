import { useEffect, useId, useState } from 'react';
import {
  Label,
  Slider,
  SliderFill,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  useLocale,
  type SliderProps,
} from 'react-aria-components';
import './RangeSlider.css';

type RangeValue = [number, number];

export interface RangeSliderProps
  extends Omit<
    SliderProps<number[]>,
    | 'children'
    | 'className'
    | 'style'
    | 'render'
    | 'value'
    | 'defaultValue'
    | 'onChange'
    | 'onChangeEnd'
    | 'orientation'
    | 'minValue'
    | 'maxValue'
  > {
  /** Nombre del filtro, visible encima de la pista («Año de lanzamiento»). Da nombre al grupo y a cada tirador. Figma: label */
  label: string;
  /** Valor del tirador mínimo. Por defecto, `minValue`. Figma: startValue */
  startValue?: number;
  /** Valor del tirador máximo. Nunca baja de `startValue`. Por defecto, `maxValue`. Figma: endValue */
  endValue?: number;
  /** Valor más bajo posible. Figma: minValue */
  minValue?: number;
  /** Valor más alto posible. Figma: maxValue */
  maxValue?: number;
  /** Muestra el valor mínimo y el máximo posibles debajo de la pista. Figma: showMarks */
  showMarks?: boolean;
  /** Se llama con `[inicio, fin]` cada vez que se mueve un tirador. */
  onChange?: (value: RangeValue) => void;
  /** Se llama con `[inicio, fin]` al soltar un tirador o tras cada tecla. */
  onChangeEnd?: (value: RangeValue) => void;
}

/**
 * Selecciona un rango de valores, como el año o el precio, para filtrar la búsqueda de discos.
 * Para un valor exacto usa TextField.
 */
export function RangeSlider({
  label,
  minValue = 0,
  maxValue = 100,
  startValue = minValue,
  endValue = maxValue,
  showMarks = true,
  onChange,
  onChangeEnd,
  formatOptions,
  ...props
}: RangeSliderProps) {
  // El componente guarda su valor y lo vuelve a tomar de las props cuando cambian:
  // así funciona solo y también controlado desde fuera con onChange.
  const id = useId();
  const [value, setValue] = useState<RangeValue>([startValue, endValue]);
  useEffect(() => {
    setValue([startValue, endValue]);
  }, [startValue, endValue]);

  // Las marcas se formatean igual que los valores: con el idioma de React Aria y formatOptions.
  const { locale } = useLocale();
  const format = (n: number) => new Intl.NumberFormat(locale, { useGrouping: false, ...formatOptions }).format(n);

  return (
    <Slider
      {...props}
      className="range-slider"
      value={value}
      minValue={minValue}
      maxValue={maxValue}
      formatOptions={{ useGrouping: false, ...formatOptions }}
      onChange={(next) => {
        const range: RangeValue = [next[0], next[1]];
        setValue(range);
        onChange?.(range);
      }}
      onChangeEnd={(next) => onChangeEnd?.([next[0], next[1]])}
    >
      {/* 1 · Etiqueta y 2 · Valores */}
      <div className="range-slider__header">
        <Label className="range-slider__label">{label}</Label>
        <SliderOutput className="range-slider__values">
          {({ state }) => (
            <>
              <span>{state.getThumbValueLabel(0)}</span>
              <span aria-hidden="true">–</span>
              <span>{state.getThumbValueLabel(1)}</span>
            </>
          )}
        </SliderOutput>
      </div>

      <SliderTrack className="range-slider__track">
        {/* 3 · Pista */}
        <div className="range-slider__rail" aria-hidden="true" />
        {/* 5 · Rango seleccionado: la capa mide lo mismo que el recorrido de los tiradores. */}
        <div className="range-slider__fill-layer" aria-hidden="true">
          <SliderFill className="range-slider__fill" />
        </div>
        {/*
          4 · Tirador mínimo y 6 · Tirador máximo. React Aria antepone la etiqueta del grupo a
          aria-labelledby, así que el nombre queda «{label} mínimo» / «{label} máximo» (2.5.3).
        */}
        <SliderThumb index={0} aria-labelledby={`${id}-min`} className="range-slider__thumb" />
        <SliderThumb index={1} aria-labelledby={`${id}-max`} className="range-slider__thumb" />
        <span id={`${id}-min`} hidden>
          mínimo
        </span>
        <span id={`${id}-max`} hidden>
          máximo
        </span>
      </SliderTrack>

      {/* 7 · Marcas: decorativas; los límites ya se anuncian en cada tirador (aria-valuemin / aria-valuemax). */}
      {showMarks ? (
        <div className="range-slider__marks" aria-hidden="true">
          <span>{format(minValue)}</span>
          <span>{format(maxValue)}</span>
        </div>
      ) : null}
    </Slider>
  );
}
