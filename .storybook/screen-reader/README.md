# Screen reader tests

Local Storybook addon. It adds a **Screen reader** tab to the addon panel, next to Interactions and Accessibility, and a `screenReader` helper for `play` functions.

It is built on [Guidepup Virtual Screen Reader](https://github.com/guidepup/virtual-screen-reader), a simulator that walks the accessibility tree the way a screen reader does (WAI-ARIA 1.2, accname 1.2, HTML-AAM) and records what it would say. The phrases come out in English (`button`, `checkbox, checked`…).

## What the tab shows

- **Interaction**: the story uses the reader in its `play` function. The tab shows what the reader says during the play, and the assertions check those phrases.
- **Reading order**: every other story is read from start to finish when it ends (like "read all" with VO+A or NVDA+↓). Nothing is checked, but you can see how the component sounds. This reading only happens in the Storybook UI, not in Vitest.
- `parameters: { screenReader: { disable: true } }` turns the reader off for a story.

## Writing a test

```tsx
import { screenReader } from '../../../.storybook/screen-reader';

// Screen reader · «Tab announces the role and the name»
export const ScreenReaderTab = meta.story({
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('button, Añadir a mis álbumes');
  },
});
```

- `screenReader.start(container)` turns the reader on and returns the [Virtual API](https://www.guidepup.dev/docs/api/class-virtual) (`next`, `previous`, `lastSpokenPhrase`, `spokenPhraseLog`, `press`…). Every call updates the panel.
- `screenReader.readAll(container)` returns the full reading order, as an array.
- `screenReader.reportFocus()` reads the focused element again (like NVDA+Tab). Use it to check a **state change on the focused element** (expanded, value, a new name): the simulator only speaks when focus moves, while VoiceOver and NVDA also announce these changes.
- Live regions are announced as `assertive: …` (`role="alert"`) or `polite: …` (`role="status"`) inside `spokenPhraseLog()`.

Stories are named `ScreenReader…` and carry a `// Screen reader · «…»` comment with the contract they check.

## Known limits (the simulator's, not the component's)

- It reads `checked` on a native checkbox as an attribute, so it does not notice when you tick one with Space. Check the initial state and confirm the change with a real screen reader.
- An overlay rendered outside the canvas (the Select listbox) is not heard when the reader is started on `canvasElement`. To hear it, start the reader on `canvasElement.ownerDocument.body`.
- It does not reproduce the verbosity, the order or the timing of each real screen reader.

**It does not replace VoiceOver or NVDA.** Before publishing a component, check it by hand with VoiceOver (macOS/iOS) and NVDA (Windows).
