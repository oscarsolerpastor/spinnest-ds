import React, { useState } from 'react';
import { AddonPanel, Badge } from 'storybook/internal/components';
import { addons, types, useChannel, useStorybookState } from 'storybook/manager-api';
import { styled } from 'storybook/theming/emotion';
import { ADDON_ID, EVENTS, PANEL_ID, PARAM_KEY, type ScreenReaderResult } from './constants';

type Results = Record<string, ScreenReaderResult>;

let results: Results = {};
const listeners = new Set<(r: Results) => void>();

function setResult(storyId: string, result: ScreenReaderResult | undefined) {
  results = { ...results };
  if (result) results[storyId] = result;
  else delete results[storyId];
  listeners.forEach((l) => l(results));
}

function useResults() {
  const [state, setState] = useState(results);
  React.useEffect(() => {
    listeners.add(setState);
    return () => void listeners.delete(setState);
  }, []);
  useChannel({
    [EVENTS.RESET]: ({ storyId }: { storyId: string }) => setResult(storyId, undefined),
    [EVENTS.RESULT]: (result: ScreenReaderResult) => setResult(result.storyId, result),
  });
  return state;
}

const Wrapper = styled.div(({ theme }) => ({
  padding: '12px 16px',
  fontSize: theme.typography.size.s2,
  color: theme.color.defaultText,
}));

const Note = styled.p(({ theme }) => ({
  margin: '0 0 12px',
  color: theme.textMutedColor,
}));

const List = styled.ol(({ theme }) => ({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  fontFamily: theme.typography.fonts.mono,
  '& > li': {
    display: 'flex',
    gap: 12,
    padding: '6px 0',
    borderBottom: `1px solid ${theme.appBorderColor}`,
  },
}));

const Index = styled.span(({ theme }) => ({
  minWidth: 24,
  textAlign: 'right',
  color: theme.textMutedColor,
}));

const Kind = styled.h2(({ theme }) => ({
  margin: '0 0 4px',
  fontSize: theme.typography.size.s2,
  fontWeight: theme.typography.weight.bold,
}));

const INTRO = {
  interaction:
    'Lo que dice el lector durante la play function de esta story. Las aserciones comprueban estas frases.',
  reading:
    'Orden de lectura de la story, de principio a fin («leer todo»). Esta story no comprueba lo que se dice: para hacerlo, usa screenReader.start(canvasElement) en su play.',
} as const;

function Panel() {
  const { storyId } = useStorybookState();
  const all = useResults();
  const result = all[storyId];

  if (!result) return <Wrapper><Note>Esperando a que termine la story…</Note></Wrapper>;
  if (result.kind === 'disabled') {
    return <Wrapper><Note>Esta story desactiva el lector de pantalla (parameters.screenReader.disable).</Note></Wrapper>;
  }

  return (
    <Wrapper>
      <Kind>{result.kind === 'interaction' ? 'Interacción' : 'Orden de lectura'}</Kind>
      <Note>
        {INTRO[result.kind]}
        {result.status === 'running' ? ' En curso…' : ''}
      </Note>
      {result.phrases.length === 0 ? (
        <Note>El lector no ha dicho nada.</Note>
      ) : (
        <List aria-label="Frases del lector de pantalla">
          {result.phrases.map((phrase, i) => (
            <li key={i}>
              <Index>{i + 1}</Index>
              <span>{phrase || '(vacío)'}</span>
            </li>
          ))}
        </List>
      )}
      <Note style={{ marginTop: 12 }}>
        Simulación con Guidepup Virtual Screen Reader: frases en inglés y sin las particularidades de cada lector.
        Confirma con VoiceOver y NVDA antes de publicar un componente.
      </Note>
    </Wrapper>
  );
}

function Title() {
  const { storyId } = useStorybookState();
  const all = useResults();
  const count = all[storyId]?.phrases?.length;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span>Screen reader</span>
      {count ? <Badge compact status="neutral">{count}</Badge> : null}
    </div>
  );
}

addons.register(ADDON_ID, () => {
  addons.add(PANEL_ID, {
    type: types.PANEL,
    title: Title,
    match: ({ viewMode }) => viewMode === 'story',
    paramKey: PARAM_KEY,
    render: ({ active }) => (
      <AddonPanel active={!!active}>
        <Panel />
      </AddonPanel>
    ),
  });
});
